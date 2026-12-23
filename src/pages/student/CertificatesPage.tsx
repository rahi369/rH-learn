import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  Lock,
  Search,
  Sparkles,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { CertificateCard } from '../../components/CertificateCard';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  fetchCustomExamResults,
  fetchLessons,
  fetchMyCertificates,
  fetchMyLeaderboardProfile,
  fetchOrInitDailyTask,
  fetchSubjectProgress,
  fetchSubjects,
  fetchUserExamAttempts,
  issueCertificateRecord,
  type SubjectProgressRecord,
} from '../../services/firestoreService';
import { academicYearToClassId } from '../../services/studyExtrasService';
import type {
  AcademicClassId,
  CertificateRecord,
  DailyTaskLog,
  LeaderboardProfile,
  Lesson,
  Subject,
} from '../../types';

interface CourseEligibility {
  courseId: string;
  courseNameBn: string;
  courseNameEn: string;
  completionPercent: number;
  eligible: boolean;
  requirements: { labelBn: string; labelEn: string; met: boolean; current: string }[];
  issuedCert?: CertificateRecord;
}

export function CertificatesPage() {
  const { t } = useLanguage();
  const { firebaseUser, profile } = useAuth();

  const [loading, setLoading] = useState(true);
  const [issuingCourseId, setIssuingCourseId] = useState<string | null>(null);
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progressList, setProgressList] = useState<SubjectProgressRecord[]>([]);
  const [dailyTask, setDailyTask] = useState<DailyTaskLog | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardProfile | null>(null);
  const [submittedExamCount, setSubmittedExamCount] = useState(0);

  const activeClassId = (
    profile?.classId ||
    academicYearToClassId(profile?.academicYear) ||
    'class-10'
  ) as AcademicClassId;
  const activeClassName = profile?.academicYear || 'Class 10';
  const activeGroup = profile?.groupId || 'science';

  useEffect(() => {
    if (!firebaseUser) return;
    let active = true;
    setLoading(true);
    Promise.all([
      fetchMyCertificates(firebaseUser.uid).catch(() => []),
      fetchSubjects(false).catch(() => []),
      fetchLessons(undefined, false).catch(() => []),
      fetchSubjectProgress(firebaseUser.uid).catch(() => []),
      fetchOrInitDailyTask(firebaseUser.uid).catch(() => null),
      fetchMyLeaderboardProfile(firebaseUser.uid).catch(() => null),
      fetchUserExamAttempts(firebaseUser.uid).catch(() => []),
      fetchCustomExamResults(firebaseUser.uid).catch(() => []),
    ])
      .then(([certs, subs, allLessons, prog, task, lb, attempts, customExams]) => {
        if (!active) return;
        setCertificates(certs);
        if (certs.length > 0 && !selectedCert) {
          setSelectedCert(certs[0]);
        }
        const classSubs = subs.filter((s) => {
          const matchesClass = !s.classId || s.classId === activeClassId;
          const matchesGroup =
            s.isCompulsory ||
            !s.groupIds ||
            s.groupIds.length === 0 ||
            s.groupIds.includes(activeGroup);
          return matchesClass && matchesGroup;
        });
        setSubjects(classSubs);
        setLessons(allLessons);
        setProgressList(prog);
        setDailyTask(task);
        setLeaderboard(lb);
        const totalExams =
          attempts.filter((a) => a.status === 'submitted').length + customExams.length;
        setSubmittedExamCount(totalExams);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [firebaseUser, activeClassId, activeGroup]);

  const courses: CourseEligibility[] = useMemo(() => {
    const completedLessonSet = new Set(dailyTask?.completedLessonIds || []);
    const progressBySubject = new Map(progressList.map((p) => [p.subjectId, p]));
    const certByCourse = new Map(certificates.map((c) => [c.courseId, c]));

    const visibleSubjects =
      profile?.selectedSubjectIds && profile.selectedSubjectIds.length > 0
        ? subjects.filter((s) => profile.selectedSubjectIds.includes(s.id) || s.isCompulsory)
        : subjects;

    const subjectCourses: CourseEligibility[] = visibleSubjects.map((sub) => {
      const courseId = `subject-${sub.id}`;
      const subLessons = lessons.filter((l) => l.subjectId === sub.id);
      const prog = progressBySubject.get(sub.id);
      const attempted = prog?.totalAttempted || 0;
      const correct = prog?.totalCorrect || 0;
      const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

      const hasPublishedLessons = subLessons.length > 0;
      const completedLessonsForSub = subLessons.filter((l) => completedLessonSet.has(l.id)).length;
      const lessonRequirementMet = hasPublishedLessons
        ? completedLessonsForSub >= subLessons.length
        : attempted >= 15;

      const practiceRequirementMet = attempted >= 15 && accuracy >= 60;

      const lessonRatio = hasPublishedLessons
        ? Math.min(1, completedLessonsForSub / Math.max(1, subLessons.length))
        : Math.min(1, attempted / 15);
      const practiceRatio =
        Math.min(1, attempted / 15) * 0.7 + (accuracy >= 60 ? 0.3 : (accuracy / 60) * 0.3);
      const completionPercent =
        lessonRequirementMet && practiceRequirementMet
          ? 100
          : Math.min(99, Math.round((lessonRatio * 0.5 + practiceRatio * 0.5) * 100));

      return {
        courseId,
        courseNameBn: `${sub.nameBn} — সম্পূর্ণ অধ্যায় ও মূল্যায়ন`,
        courseNameEn: `${sub.nameEn} — Complete Syllabus & Assessment`,
        completionPercent,
        eligible: lessonRequirementMet && practiceRequirementMet,
        requirements: [
          hasPublishedLessons
            ? {
                labelBn: 'বিষয়ের সকল প্রকাশিত লেসন সম্পন্ন করুন',
                labelEn: 'Complete all published subject lessons',
                met: lessonRequirementMet,
                current: `${completedLessonsForSub}/${subLessons.length}`,
              }
            : {
                labelBn: 'বিষয়ে ন্যূনতম ১৫টি MCQ সমাধান করুন',
                labelEn: 'Solve at least 15 subject MCQs',
                met: lessonRequirementMet,
                current: `${attempted}/15`,
              },
          {
            labelBn: 'ন্যূনতম ১৫টি MCQ প্র্যাকটিস ও ৬০%+ নির্ভুলতা',
            labelEn: '15+ MCQs solved with 60%+ accuracy',
            met: practiceRequirementMet,
            current: `${attempted}/15 · ${accuracy}%`,
          },
        ],
        issuedCert: certByCourse.get(courseId),
      };
    });

    const completedSubjectsCount = subjectCourses.filter((c) => c.eligible).length;
    const minSubjectsTarget = Math.min(3, Math.max(1, visibleSubjects.length));
    const hasExam = submittedExamCount >= 1;
    const totalXp = leaderboard?.xp || 0;
    const xpMet = totalXp >= 250;
    const trackEligible =
      completedSubjectsCount >= minSubjectsTarget && hasExam && xpMet;

    const trackCompletionPercent = trackEligible
      ? 100
      : Math.min(
          99,
          Math.round(
            (Math.min(1, completedSubjectsCount / minSubjectsTarget) * 0.5 +
              (hasExam ? 0.25 : 0) +
              Math.min(1, totalXp / 250) * 0.25) *
              100
          )
        );

    const trackCourse: CourseEligibility = {
      courseId: `track-${activeClassId}-${activeGroup}`,
      courseNameBn: `${activeClassName} (${activeGroup}) একাডেমিক মাস্টারি ট্র্যাক`,
      courseNameEn: `${activeClassName} (${activeGroup}) Academic Mastery Track`,
      completionPercent: trackCompletionPercent,
      eligible: trackEligible,
      requirements: [
        {
          labelBn: `অন্তত ${minSubjectsTarget}টি বিষয় ১০০% সম্পন্ন করুন`,
          labelEn: `Complete at least ${minSubjectsTarget} subjects 100%`,
          met: completedSubjectsCount >= minSubjectsTarget,
          current: `${completedSubjectsCount}/${minSubjectsTarget}`,
        },
        {
          labelBn: 'অন্তত ১টি মডেল টেস্ট বা কাস্টম পরীক্ষা সম্পন্ন করুন',
          labelEn: 'Complete at least 1 Model Test or Custom Exam',
          met: hasExam,
          current: `${submittedExamCount}/1`,
        },
        {
          labelBn: 'সক্রিয় অনুশীলনে ২৫০+ XP অর্জন করুন',
          labelEn: 'Earn 250+ XP through active practice',
          met: xpMet,
          current: `${totalXp}/250 XP`,
        },
      ],
      issuedCert: certByCourse.get(`track-${activeClassId}-${activeGroup}`),
    };

    return [trackCourse, ...subjectCourses].sort((a, b) => {
      if (a.issuedCert && !b.issuedCert) return -1;
      if (!a.issuedCert && b.issuedCert) return 1;
      if (a.eligible && !b.eligible) return -1;
      if (!a.eligible && b.eligible) return 1;
      return b.completionPercent - a.completionPercent;
    });
  }, [
    activeClassId,
    activeClassName,
    activeGroup,
    certificates,
    dailyTask,
    leaderboard,
    lessons,
    profile?.selectedSubjectIds,
    progressList,
    subjects,
    submittedExamCount,
  ]);

  const handleIssueCertificate = async (course: CourseEligibility) => {
    if (!firebaseUser || !course.eligible || course.completionPercent < 100) return;
    setIssuingCourseId(course.courseId);
    setStatusMessage(null);
    try {
      const studentName =
        profile?.fullName ||
        firebaseUser.displayName ||
        firebaseUser.email ||
        'RH Learn Scholar';
      const cert = await issueCertificateRecord(
        {
          studentName,
          classId: activeClassId,
          className: activeClassName,
          courseId: course.courseId,
          courseNameBn: course.courseNameBn,
          courseNameEn: course.courseNameEn,
          completionPercent: 100,
        },
        firebaseUser.uid
      );
      setCertificates((prev) => {
        const filtered = prev.filter((c) => c.certificateId !== cert.certificateId);
        return [cert, ...filtered];
      });
      setSelectedCert(cert);
      setStatusMessage(
        t(
          `অভিনন্দন! আপনার ভেরিফায়েড সার্টিফিকেট (${cert.certificateId}) সফলভাবে ইস্যু হয়েছে।`,
          `Verified certificate (${cert.certificateId}) issued successfully.`
        )
      );
    } catch (err) {
      setStatusMessage(
        err instanceof Error
          ? err.message
          : t('সার্টিফিকেট ইস্যু করা সম্ভব হয়নি।', 'Unable to issue certificate right now.')
      );
    } finally {
      setIssuingCourseId(null);
    }
  };

  return (
    <StudentLayout
      title={t('ডিজিটাল সার্টিফিকেট ও যাচাই', 'Digital Certificates & Verification')}
      subtitle={t(
        'সম্পূর্ণ কোর্স ও লেসন শেষ করে RH Learn-এর ভেরিফায়েড ডিজিটাল সনদ অর্জন করুন',
        'Earn verified RH Learn digital certificates upon 100% completion of lessons and evaluations'
      )}
    >
      <div className="space-y-6">
        {/* Strict Verification Integrity Banner */}
        <section className="no-print rounded-2xl border border-[#1B3B31]/15 dark:border-[#D8B878]/25 bg-[#FFFFFF]/92 dark:bg-[#131F1B]/92 backdrop-blur-xs p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold flex items-center gap-2 text-[#1B3B31] dark:text-[#D8B878]">
              <BadgeCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t('যাচাইকৃত ও স্বচ্ছ সার্টিফিকেশন নীতি', 'Verified Completion Policy')}</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#1B2420]/75 dark:text-[#F2EFE9]/75 leading-relaxed">
              {t(
                'অসম্পূর্ণ কোর্স বা অসম্পূর্ণ লেসনের জন্য কখনোই সার্টিফিকেট ইস্যু করা হয় না। প্রতিটি বিষয় বা একাডেমিক ট্র্যাক ১০০% সম্পন্ন হলেই স্থায়ী Certificate ID সহ সনদ তৈরি হবে এবং যে কেউ Public Verify পেজ থেকে যাচাই করতে পারবেন।',
                'Certificates are strictly issued only after 100% verified completion of lessons and assessments. Each certificate receives a permanent ID verifiable publicly.'
              )}
            </p>
          </div>
          <Link
            to="/verify"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#1B3B31]/20 dark:border-[#D8B878]/35 text-xs font-semibold text-[#1B3B31] dark:text-[#D8B878] hover:bg-[#F5F2EB] dark:hover:bg-white/5 shrink-0 min-h-[44px]"
          >
            <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('সার্টিফিকেট যাচাই পোর্টাল', 'Verify Any Certificate')}</span>
          </Link>
        </section>

        {statusMessage && (
          <div className="no-print rounded-xl border border-emerald-600/30 bg-emerald-600/10 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-900 dark:text-emerald-200">
            {statusMessage}
          </div>
        )}

        {/* Active / Selected Certificate Preview */}
        {selectedCert && (
          <section className="space-y-3">
            <div className="no-print flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <Award className="w-5 h-5 text-[#1B3B31] dark:text-[#D8B878]" aria-hidden="true" />
                <span>{t('সার্টিফিকেট প্রিভিউ ও প্রিন্ট', 'Certificate Preview & PDF')}</span>
              </h2>
              {certificates.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {certificates.map((cert) => (
                    <button
                      key={cert.certificateId}
                      type="button"
                      onClick={() => setSelectedCert(cert)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors min-h-[36px] ${
                        selectedCert.certificateId === cert.certificateId
                          ? 'bg-[#1B3B31] text-white border-[#1B3B31] dark:bg-[#D8B878] dark:text-[#0C1411] dark:border-[#D8B878]'
                          : 'border-[#1B3B31]/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      {cert.certificateId}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <CertificateCard certificate={selectedCert} />
          </section>
        )}

        {/* Course Completion & Issuance Eligibility Tracker */}
        <section className="no-print space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">
              {t(`${activeClassName}-এর কোর্সসমূহ ও যোগ্যতা`, `${activeClassName} Courses & Completion Status`)}
            </h2>
            <span className="text-xs font-mono text-[#1B2420]/60 dark:text-[#F2EFE9]/60">
              {certificates.length} {t('টি ইস্যুকৃত সনদ', 'Issued')}
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-48 rounded-2xl bg-[#FFFFFF]/80 dark:bg-[#131F1B]/80 animate-pulse" />
              <div className="h-48 rounded-2xl bg-[#FFFFFF]/80 dark:bg-[#131F1B]/80 animate-pulse" />
            </div>
          ) : courses.length === 0 ? (
            <div className="rounded-2xl border border-[#1B3B31]/12 dark:border-white/12 bg-[#FFFFFF]/90 dark:bg-[#131F1B]/90 p-8 text-center space-y-3">
              <BookOpen className="w-8 h-8 mx-auto text-[#1B3B31] dark:text-[#D8B878]" />
              <p className="text-sm">
                {t('প্রথমে আপনার প্রোফাইল থেকে শ্রেণি ও বিষয় নির্বাচন করুন।', 'Select your class and subjects in Profile first.')}
              </p>
              <Link
                to="/profile"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411] text-xs font-semibold min-h-[44px]"
              >
                {t('প্রোফাইল সেটআপ', 'Update Profile')}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses.map((course) => {
                const issued = course.issuedCert;
                const isIssuing = issuingCourseId === course.courseId;
                return (
                  <div
                    key={course.courseId}
                    className={`rounded-2xl border p-5 space-y-4 bg-[#FFFFFF]/92 dark:bg-[#131F1B]/92 backdrop-blur-xs flex flex-col justify-between ${
                      issued
                        ? 'border-emerald-600/35'
                        : course.eligible
                          ? 'border-[#D4AF63]'
                          : 'border-[#1B3B31]/12 dark:border-white/12'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-base font-bold leading-snug">
                            {t(course.courseNameBn, course.courseNameEn)}
                          </h3>
                          <p className="text-xs font-mono text-[#1B2420]/60 dark:text-[#F2EFE9]/60 mt-0.5">
                            {activeClassName} · {course.completionPercent}% {t('সম্পন্ন', 'Completed')}
                          </p>
                        </div>
                        {issued ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t('ইস্যু সম্পন্ন', 'Issued')}</span>
                          </span>
                        ) : course.eligible ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#D4AF63]/20 text-[#1B3B31] dark:text-[#D8B878] text-[11px] font-bold shrink-0">
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t('প্রস্তুত', 'Eligible')}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/5 dark:bg-white/10 text-[#1B2420]/65 dark:text-[#F2EFE9]/65 text-[11px] font-semibold shrink-0">
                            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t('অসম্পূর্ণ', 'Locked')}</span>
                          </span>
                        )}
                      </div>

                      {/* Completion Bar */}
                      <div className="h-2 rounded-full bg-[#F5F2EB] dark:bg-[#0C1411] overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            issued || course.eligible
                              ? 'bg-emerald-600 dark:bg-[#D8B878]'
                              : 'bg-[#1B3B31]/65 dark:bg-[#D8B878]/65'
                          }`}
                          style={{ width: `${course.completionPercent}%` }}
                        />
                      </div>

                      {/* Checklist */}
                      <ul className="space-y-1.5 text-xs">
                        {course.requirements.map((req, idx) => (
                          <li
                            key={idx}
                            className="flex items-center justify-between gap-2 text-[#1B2420]/80 dark:text-[#F2EFE9]/80"
                          >
                            <span className="flex items-center gap-1.5 min-w-0">
                              <CheckCircle2
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  req.met
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-[#1B2420]/25 dark:text-white/25'
                                }`}
                                aria-hidden="true"
                              />
                              <span className="truncate">{t(req.labelBn, req.labelEn)}</span>
                            </span>
                            <span className="font-mono text-[11px] font-semibold shrink-0">
                              {req.current}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2">
                      {issued ? (
                        <button
                          type="button"
                          onClick={() => setSelectedCert(issued)}
                          className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411] text-xs font-semibold hover:opacity-95"
                        >
                          {t(`সার্টিফিকেট দেখুন (${issued.certificateId})`, `View Certificate (${issued.certificateId})`)}
                        </button>
                      ) : course.eligible ? (
                        <button
                          type="button"
                          disabled={isIssuing}
                          onClick={() => void handleIssueCertificate(course)}
                          className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411] text-xs font-semibold hover:opacity-95 disabled:opacity-50"
                        >
                          {isIssuing
                            ? t('ইস্যু হচ্ছে...', 'Issuing Certificate...')
                            : t('ভেরিফায়েড সার্টিফিকেট ইস্যু করুন', 'Issue Verified Certificate')}
                        </button>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            to="/subjects"
                            className="flex-1 text-center min-h-[40px] flex items-center justify-center px-3 py-2 rounded-lg border border-[#1B3B31]/15 dark:border-white/15 text-xs font-semibold hover:bg-[#F5F2EB] dark:hover:bg-white/5"
                          >
                            {t('লেসন পড়ুন', 'Complete Lessons')}
                          </Link>
                          <Link
                            to="/practice"
                            className="flex-1 text-center min-h-[40px] flex items-center justify-center px-3 py-2 rounded-lg border border-[#1B3B31]/15 dark:border-white/15 text-xs font-semibold hover:bg-[#F5F2EB] dark:hover:bg-white/5"
                          >
                            {t('MCQ অনুশীলন', 'Practice MCQ')}
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </StudentLayout>
  );
}
