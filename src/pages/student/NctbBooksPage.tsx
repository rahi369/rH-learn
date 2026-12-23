import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  ExternalLink,
  FileDown,
  Globe,
  GraduationCap,
  Info,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { ALL_CLASS_OPTIONS } from '../../data/schoolCurriculumPack';
import {
  NCTB_FREE_TEXTBOOKS,
  NCTB_STREAM_OPTIONS,
  NctbStreamId,
  OFFICIAL_PORTAL_INFO,
} from '../../data/nctbTextbooksCatalog';
import { academicYearToClassId, isJuniorClass } from '../../services/studyExtrasService';
import type { AcademicClassId } from '../../types';

function resolveInitialStream(
  educationBoard?: string,
  groupId?: string,
  classId?: string
): NctbStreamId {
  if (educationBoard === 'Madrasah') return 'madrasah';
  if (educationBoard === 'Technical') return 'technical';
  if (isJuniorClass(classId)) return 'general';
  if (groupId === 'humanities') return 'humanities';
  if (groupId === 'business-studies') return 'business-studies';
  return 'science';
}

export function NctbBooksPage() {
  const { t, lang } = useLanguage();
  const { profile } = useAuth();

  const studentClassId = (
    profile?.classId || academicYearToClassId(profile?.academicYear)
  ) as AcademicClassId | 'all';

  const [selectedClass, setSelectedClass] = useState<AcademicClassId>(
    studentClassId && studentClassId !== 'all' ? studentClassId : 'class-10'
  );
  const [selectedStream, setSelectedStream] = useState<NctbStreamId>(() =>
    resolveInitialStream(profile?.educationBoard, profile?.groupId, studentClassId)
  );
  const [versionFilter, setVersionFilter] = useState<'all' | 'bn' | 'en'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (profile) {
      const cls = (
        profile.classId || academicYearToClassId(profile.academicYear)
      ) as AcademicClassId | 'all';
      if (cls && cls !== 'all') {
        setSelectedClass(cls);
      }
      setSelectedStream(resolveInitialStream(profile.educationBoard, profile.groupId, cls));
    }
  }, [profile]);

  const juniorSelected = isJuniorClass(selectedClass);

  const filteredBooks = useMemo(() => {
    return NCTB_FREE_TEXTBOOKS.filter((book) => {
      if (!book.classIds.includes(selectedClass)) return false;

      if (juniorSelected) {
        if (selectedStream === 'madrasah') {
          if (!book.streams.includes('madrasah')) return false;
        } else if (!book.streams.includes('general')) {
          return false;
        }
      } else {
        if (!book.streams.includes(selectedStream)) return false;
      }

      if (versionFilter !== 'all' && !book.versions.includes(versionFilter)) return false;

      const kw = searchQuery.trim().toLowerCase();
      if (kw) {
        const hay = `${book.titleBn} ${book.titleEn} ${book.category} ${book.publisherPortal}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [selectedClass, selectedStream, juniorSelected, versionFilter, searchQuery]);

  const activeClassObj = ALL_CLASS_OPTIONS.find((c) => c.id === selectedClass);
  const activeStreamObj = NCTB_STREAM_OPTIONS.find((s) => s.id === selectedStream);

  const categoryLabel = (cat: string) => {
    if (cat === 'compulsory') return t('আবশ্যিক', 'Compulsory');
    if (cat === 'group') return t('বিভাগভিত্তিক', 'Group Core');
    if (cat === 'optional') return t('ঐচ্ছিক / ৪র্থ বিষয়', 'Optional / 4th');
    if (cat === 'religious') return t('ধর্মীয় / দাখিল-আলিম', 'Religious / Madrasah');
    return t('কারিগরি ট্রেড', 'Technical Trade');
  };

  const portalLabel = (portal: 'nctb' | 'bteb' | 'bmeb') => {
    if (portal === 'bteb') return 'BTEB';
    if (portal === 'bmeb') return 'BMEB';
    return 'NCTB';
  };

  const profileSummaryBadge = useMemo(() => {
    if (!profile) return null;
    const boardTxt = profile.educationBoard ? `${profile.educationBoard} Board` : '';
    const groupTxt = isJuniorClass(studentClassId)
      ? t('সাধারণ', 'General')
      : profile.groupId === 'humanities'
      ? t('মানবিক / Arts', 'Humanities / Arts')
      : profile.groupId === 'business-studies'
      ? t('ব্যবসায় শিক্ষা / Commerce', 'Business Studies')
      : t('বিজ্ঞান / Science', 'Science');
    return [profile.academicYear, groupTxt, boardTxt].filter(Boolean).join(' · ');
  }, [profile, studentClassId, t]);

  return (
    <StudentLayout
      title={t('NCTB প্রদত্ত বিনামূল্যের পাঠ্যবই (PDF)', 'NCTB Free Official Textbooks (PDF)')}
      subtitle={t(
        'ক্লাস ৬–১২ · বিজ্ঞান, মানবিক, ব্যবসায় শিক্ষা, মাদ্রাসা (দাখিল/আলিম) ও কারিগরি (ভোকেশনাল) অফিসিয়াল PDF পোর্টাল',
        'Class 6–12 · Official free PDF access for Science, Humanities, Business Studies, Madrasah & Technical streams'
      )}
    >
      <div className="space-y-6">
        {/* Logged-in auto-detected stream banner */}
        {profile && (
          <div className="rounded-xl border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#203A32]/5 dark:bg-[#D8B878]/10 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-[#203A32] dark:text-[#D8B878]" />
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm font-semibold text-[#202824] dark:text-[#F2EFE9]">
                  {t(
                    'আপনার প্রোফাইল অনুযায়ী নির্ধারিত NCTB পাঠ্যবই অটো-সিলেক্ট করা হয়েছে',
                    'Textbooks automatically matched to your logged-in class, group & board'
                  )}
                </p>
                <p className="text-xs text-[#202824]/75 dark:text-[#F2EFE9]/75 font-medium">
                  {profileSummaryBadge}
                </p>
              </div>
            </div>
            <Link
              to="/profile"
              className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
            >
              {t('বিভাগ / বোর্ড পরিবর্তন করুন', 'Update Class / Board')}
            </Link>
          </div>
        )}

        {/* Transparent official PDF notice */}
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 flex items-start gap-3">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#315B4D] dark:text-[#D8B878]" />
          <div className="space-y-1 text-xs leading-relaxed text-[#202824]/80 dark:text-[#F2EFE9]/80">
            <p>
              {t(
                'সকল বইয়ের মূল বিনামূল্যের PDF সরাসরি বাংলাদেশ সরকারের অফিসিয়াল পোর্টাল — NCTB (nctb.gov.bd), কারিগরি শিক্ষা বোর্ড (bteb.gov.bd) ও মাদ্রাসা শিক্ষা বোর্ড (bmeb.gov.bd) — থেকে ডাউনলোড করতে পারবেন। কোনো ভুয়া বা অননুমোদিত ডাউনলোড লিংক ব্যবহার করা হয়নি।',
                'All official free textbook PDFs open directly on Bangladesh Government portals — NCTB (nctb.gov.bd), BTEB (bteb.gov.bd), and BMEB (bmeb.gov.bd). No fabricated or unofficial download links are used.'
              )}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              {Object.entries(OFFICIAL_PORTAL_INFO).map(([key, info]) => (
                <a
                  key={key}
                  href={info.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? info.nameBn : info.nameEn}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Class & Stream selectors */}
        <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 sm:p-5 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
              {t('১. শ্রেণি নির্বাচন করুন (৬ষ্ঠ–১২শ)', '1. Choose Class (6–12)')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ALL_CLASS_OPTIONS.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setSelectedClass(cls.id as AcademicClassId)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    selectedClass === cls.id
                      ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                      : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10 hover:border-[#203A32]/40'
                  }`}
                >
                  {lang === 'bn' ? cls.nameBn : cls.nameEn}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
              {juniorSelected
                ? t('২. শিক্ষাধারা (সাধারণ / মাদ্রাসা)', '2. Stream (General / Madrasah)')
                : t(
                    '২. বিভাগ ও বোর্ড নির্বাচন করুন (বিজ্ঞান, আর্টস, কমার্স, মাদ্রাসা, কারিগরি)',
                    '2. Choose Group / Board Stream'
                  )}
            </p>
            <div className="flex flex-wrap gap-2">
              {juniorSelected ? (
                <>
                  <button
                    type="button"
                    onClick={() => setSelectedStream('general')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      selectedStream !== 'madrasah'
                        ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                        : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10'
                    }`}
                  >
                    {t('সাধারণ মাধ্যমিক (NCTB)', 'General Secondary (NCTB)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedStream('madrasah')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      selectedStream === 'madrasah'
                        ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                        : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10'
                    }`}
                  >
                    {t('মাদ্রাসা / দাখিল (NCTB ও BMEB)', 'Madrasah / Dakhil')}
                  </button>
                </>
              ) : (
                NCTB_STREAM_OPTIONS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedStream(st.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      selectedStream === st.id
                        ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                        : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10 hover:border-[#203A32]/40'
                    }`}
                  >
                    {lang === 'bn' ? st.bn : st.en}
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
              {(
                [
                  { id: 'all', bn: 'সব ভার্সন', en: 'All Versions' },
                  { id: 'bn', bn: 'বাংলা ভার্সন', en: 'Bangla Version' },
                  { id: 'en', bn: 'English Version', en: 'English Version' },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVersionFilter(v.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                    versionFilter === v.id
                      ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                      : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                  }`}
                >
                  {t(v.bn, v.en)}
                </button>
              ))}
            </div>

            <div className="relative flex-1 min-w-[220px]">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#202824]/45 dark:text-[#F2EFE9]/45"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('বইয়ের নাম খুঁজুন (যেমন: পদার্থ, আরবি, ট্রেড)...', 'Search textbooks...')}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              />
            </div>

            <span className="font-mono text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 whitespace-nowrap">
              {t(`${filteredBooks.length}টি বই`, `${filteredBooks.length} books`)}
            </span>
          </div>
        </section>

        {/* Active selection header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="font-display text-base sm:text-lg font-bold flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" />
              <span>
                {activeClassObj ? (lang === 'bn' ? activeClassObj.nameBn : activeClassObj.nameEn) : selectedClass}
                {' · '}
                {juniorSelected && selectedStream !== 'madrasah'
                  ? t('সাধারণ মাধ্যমিক', 'General Secondary')
                  : activeStreamObj
                  ? lang === 'bn'
                    ? activeStreamObj.bn
                    : activeStreamObj.en
                  : selectedStream}
              </span>
            </h2>
            {activeStreamObj && !juniorSelected && (
              <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                {lang === 'bn' ? activeStreamObj.descBn : activeStreamObj.descEn}
              </p>
            )}
          </div>
          <Link
            to="/library"
            className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
          >
            {t('সূত্র শিট ও অফলাইন প্যাক দেখুন →', 'Formula Sheets & Offline Packs →')}
          </Link>
        </div>

        {/* Books Grid */}
        {filteredBooks.length === 0 ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-2">
            <BookOpen className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" />
            <p className="text-sm font-semibold">
              {t('এই ফিল্টারে কোনো বই পাওয়া যায়নি', 'No textbooks match this filter')}
            </p>
            <button
              type="button"
              onClick={() => {
                setVersionFilter('all');
                setSearchQuery('');
              }}
              className="mt-2 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
            >
              {t('ফিল্টার রিসেট করুন', 'Reset Filters')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBooks.map((book) => (
              <article
                key={book.id}
                className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 flex flex-col justify-between gap-4 hover:border-[#203A32]/35 dark:hover:border-[#D8B878]/35 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                    <span className="px-2 py-0.5 rounded bg-[#203A32]/10 dark:bg-[#D8B878]/15 text-[#203A32] dark:text-[#D8B878]">
                      {categoryLabel(book.category)}
                    </span>
                    <span className="font-mono text-[#202824]/60 dark:text-[#F2EFE9]/60">
                      {portalLabel(book.publisherPortal)} ·{' '}
                      {book.versions.length === 2
                        ? t('বাংলা + EN', 'BN + EN')
                        : book.versions[0] === 'en'
                        ? 'English'
                        : t('বাংলা', 'Bangla')}
                    </span>
                  </div>

                  <h3 className="font-display text-sm sm:text-base font-bold leading-snug">
                    {lang === 'bn' ? book.titleBn : book.titleEn}
                  </h3>
                  {lang === 'bn' && book.titleEn !== book.titleBn && (
                    <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
                      {book.titleEn}
                    </p>
                  )}

                  {(book.noteBn || book.noteEn) && (
                    <p className="text-[11px] leading-relaxed text-[#202824]/70 dark:text-[#F2EFE9]/70 pt-1">
                      {lang === 'bn' ? book.noteBn : book.noteEn}
                    </p>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-[#202824]/10 dark:border-white/10">
                  <a
                    href={book.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold hover:opacity-95"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>
                      {t(
                        `ফ্রি PDF ডাউনলোড (${portalLabel(book.publisherPortal)})`,
                        `Free Official PDF (${portalLabel(book.publisherPortal)})`
                      )}
                    </span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  {book.subjectId && (
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        to={`/practice?subject=${book.subjectId}`}
                        className="inline-flex items-center justify-center px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-[11px] font-semibold hover:border-[#203A32]/40"
                      >
                        {t('MCQ প্র্যাকটিস', 'MCQ Practice')}
                      </Link>
                      <Link
                        to={`/board-questions?subject=${book.subjectId}`}
                        className="inline-flex items-center justify-center px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-[11px] font-semibold hover:border-[#203A32]/40"
                      >
                        {t('বোর্ড প্রশ্ন', 'Board Archive')}
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
