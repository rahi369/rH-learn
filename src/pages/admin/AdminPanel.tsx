import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { Check, Database, Download, Eye, Mail, ShieldAlert, Trash2, X } from 'lucide-react';
import { AdminLayout, canAccessAdminSection } from '../../components/AdminLayout';
import { useLanguage } from '../../context/LanguageContext';
import { isBootstrappedAdminEmail, useAuth } from '../../context/AuthContext';
import { ALL_CLASS_OPTIONS } from '../../data/schoolCurriculumPack';
import { useModalOverlayLock } from '../../hooks/useModalOverlayLock';
import { academicYearToClassId } from '../../services/studyExtrasService';
import { formatFirebaseAuthError } from '../../utils/authErrorMessages';
import {
  assignAdminRole,
  deleteNoticeDoc,
  exportFullCurriculumBackup,
  fetchAdminDashboardMetrics,
  fetchAdminRoles,
  fetchAllClassChangeRequests,
  fetchAllExamAttemptsAdmin,
  fetchAllStudents,
  fetchAuditLogs,
  fetchCustomExamResults,
  fetchExams,
  fetchMcqQuestions,
  fetchMyLeaderboardProfile,
  fetchNotices,
  fetchPracticeSessions,
  fetchSubjectProgress,
  fetchSubjects,
  fetchUserExamAttempts,
  reviewClassChangeRequest,
  revokeAdminRole,
  seedStarterHscCurriculum,
  SubjectProgressRecord,
  toggleStudentAccountStatus,
  updateStudentAccountRole,
  upsertExam,
  upsertNotice,
} from '../../services/firestoreService';
import {
  AccountRole,
  AdminRoleRecord,
  AdminRoleType,
  AuditLog,
  ClassChangeRequest,
  CustomExamRecord,
  Exam,
  ExamAttempt,
  ExamCategory,
  HscGroupId,
  LeaderboardProfile,
  McqQuestion,
  Notice,
  PracticeSession,
  Subject,
  UserProfile,
} from '../../types';
import {
  AdminChaptersAndTopicsSection,
  AdminClassesSection,
  AdminCqAndBoardSection,
  AdminGroupsSection,
  AdminMcqSection,
  AdminSubjectsSection,
} from './AdminCurriculumAndContent';
import {
  AdminBooksSection,
  AdminSscEnglishSection,
} from './AdminBooksAndEnglish';
import {
  AdminCertificatesSection,
  AdminEcosystemSection,
  AdminModerationSection,
  AdminPlatformSettingsSection,
  AdminSupportAndSecuritySection,
} from './AdminEcosystemPage';

export function AdminPanel() {
  const { t } = useLanguage();
  const {
    firebaseUser,
    adminRole,
    authReady,
    isEmailVerified,
    signInWithGoogle,
    logout,
    resendVerificationEmail,
    refreshUserStatus,
  } = useAuth();
  const location = useLocation();
  const subpath = location.pathname
    .replace(/^\/(admin|rh-manage)(\/|$)/, '')
    .replace(/^\/+/, '');
  const [authActionError, setAuthActionError] = useState<string | null>(null);
  const [authActionMsg, setAuthActionMsg] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const actor = {
    uid: firebaseUser?.uid || '',
    email: firebaseUser?.email || '',
    canEditContent:
      adminRole === 'super_admin' ||
      adminRole === 'admin' ||
      adminRole === 'content_manager' ||
      adminRole === 'question_manager' ||
      adminRole === 'teacher' ||
      adminRole === 'moderator',
    canEditExams:
      adminRole === 'super_admin' ||
      adminRole === 'admin' ||
      adminRole === 'exam_manager' ||
      adminRole === 'question_manager' ||
      adminRole === 'teacher',
    canHandleSupport:
      adminRole === 'super_admin' || adminRole === 'admin' || adminRole === 'support_manager',
    isSuperAdmin: adminRole === 'super_admin' || adminRole === 'admin',
  };

  if (!authReady) {
    return (
      <AdminLayout title={t('অ্যাডমিন প্যানেল', 'Admin Panel')}>
        <div className="h-40 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
      </AdminLayout>
    );
  }

  if (!firebaseUser || !isEmailVerified || !adminRole) {
    const isAdminEmailUnverified =
      Boolean(firebaseUser) &&
      !isEmailVerified &&
      isBootstrappedAdminEmail(firebaseUser?.email);

    return (
      <AdminLayout title={t('সুরক্ষিত অ্যাডমিন প্রবেশাধিকার', 'Protected Admin Access')}>
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 sm:p-8 max-w-xl mx-auto text-center space-y-4">
          <ShieldAlert className="w-10 h-10 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold">
            {t('অ্যাডমিন প্যানেল লগইন', 'Administrator Sign In')}
          </h2>
          <p className="text-sm text-[#202824]/75 dark:text-[#F2EFE9]/75 leading-relaxed">
            {isAdminEmailUnverified
              ? t(
                  `আপনি ${firebaseUser?.email} দিয়ে লগইন আছেন, তবে অ্যাডমিন প্যানেলের নিরাপত্তার জন্য ইমেইল ভেরিফিকেশন সম্পন্ন করতে হবে।`,
                  `You are signed in as ${firebaseUser?.email}, but email verification is required for Admin access.`
                )
              : firebaseUser
              ? t(
                  `বর্তমানে লগইন করা অ্যাকাউন্ট (${firebaseUser.email}) সাধারণ শিক্ষার্থী অ্যাকাউন্ট। অ্যাডমিন প্যানেলে প্রবেশ করতে অনুমোদিত অ্যাডমিন অ্যাকাউন্ট (rahihumaun369@gmail.com বা humaunrahi07@gmail.com) দিয়ে সাইন ইন করুন।`,
                  `Signed in as ${firebaseUser.email}, which does not have Admin permissions. Sign in with an authorized admin email (rahihumaun369@gmail.com or humaunrahi07@gmail.com).`
                )
              : t(
                  'অ্যাডমিন প্যানেলে প্রবেশ করতে অনুমোদিত সুপার অ্যাডমিন ইমেইল (rahihumaun369@gmail.com অথবা humaunrahi07@gmail.com) দিয়ে Google অথবা ইমেইল-পাসওয়ার্ডের মাধ্যমে লগইন করুন।',
                  'Sign in with an authorized Super Admin email (rahihumaun369@gmail.com or humaunrahi07@gmail.com) via Google or Email/Password to access the Admin Console.'
                )}
          </p>

          {authActionError && (
            <p className="text-xs text-red-700 dark:text-red-300 bg-red-600/10 border border-red-600/20 rounded-lg p-2.5">
              {authActionError}
            </p>
          )}
          {authActionMsg && (
            <p className="text-xs text-[#203A32] dark:text-[#D8B878] bg-[#203A32]/5 dark:bg-[#D8B878]/10 border border-[#203A32]/20 rounded-lg p-2.5">
              {authActionMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {isAdminEmailUnverified ? (
              <>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={async () => {
                    setAuthBusy(true);
                    setAuthActionError(null);
                    try {
                      await refreshUserStatus();
                    } catch (err) {
                      setAuthActionError(formatFirebaseAuthError(err, t).message);
                    } finally {
                      setAuthBusy(false);
                    }
                  }}
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[42px]"
                >
                  {t('ভেরিফিকেশন যাচাই করুন', 'Check Verification')}
                </button>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={async () => {
                    setAuthBusy(true);
                    setAuthActionError(null);
                    try {
                      await resendVerificationEmail();
                      setAuthActionMsg(t('ভেরিফিকেশন লিংক ইমেইলে পাঠানো হয়েছে।', 'Verification email sent.'));
                    } catch (err) {
                      setAuthActionError(formatFirebaseAuthError(err, t).message);
                    } finally {
                      setAuthBusy(false);
                    }
                  }}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-[#202824]/20 dark:border-white/20 text-sm font-medium min-h-[42px]"
                >
                  {t('ভেরিফিকেশন ইমেইল পাঠান', 'Resend Email')}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={async () => {
                    setAuthBusy(true);
                    setAuthActionError(null);
                    try {
                      if (firebaseUser) await logout();
                      await signInWithGoogle();
                    } catch (err) {
                      setAuthActionError(formatFirebaseAuthError(err, t).message);
                    } finally {
                      setAuthBusy(false);
                    }
                  }}
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[42px] disabled:opacity-60"
                >
                  {t('Google দিয়ে অ্যাডমিন লগইন', 'Sign In with Google (Admin)')}
                </button>
                <Link
                  to={`/login?next=${encodeURIComponent(location.pathname)}`}
                  onClick={async () => {
                    if (firebaseUser) await logout();
                  }}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-[#202824]/20 dark:border-white/20 text-sm font-medium min-h-[42px]"
                >
                  {t('ইমেইল/পাসওয়ার্ড দিয়ে লগইন', 'Sign In with Email')}
                </Link>
              </>
            )}
          </div>
        </div>
      </AdminLayout>
    );
  }

  const sectionTitles: Record<string, string> = {
    '': t('অ্যাডমিন ওভারভিউ', 'Admin Overview'),
    students: t('শিক্ষার্থী ব্যবস্থাপনা', 'Student Management'),
    classes: t('শ্রেণি ব্যবস্থাপনা', 'Class Management'),
    groups: t('বিভাগ ব্যবস্থাপনা', 'Group Management'),
    subjects: t('বিষয় ব্যবস্থাপনা', 'Subject Management'),
    books: t('বই ব্যবস্থাপনা', 'Book Management'),
    chapters: t('অধ্যায় ব্যবস্থাপনা', 'Chapter Management'),
    topics: t('ইউনিট ও টপিক', 'Units & Topics'),
    'english-ssc': t('SSC English কাঠামো ও টাস্ক', 'SSC English Blueprint & Tasks'),
    questions: t('MCQ প্রশ্নব্যাংক', 'MCQ Management'),
    cq: t('CQ সৃজনশীল', 'CQ Management'),
    exams: t('পরীক্ষা ব্যবস্থাপনা', 'Exam Management'),
    'board-questions': t('বোর্ড প্রশ্ন', 'Board Question Management'),
    ecosystem: t('লেসন, ভিডিও ও লাইব্রেরি', 'Lessons, Videos & Library'),
    moderation: t('মডারেশন ও রিপোর্ট', 'Moderation & Reports'),
    support: t('সাপোর্ট ও নিরাপত্তা লগ', 'Support Tickets & Security Logs'),
    certificates: t('সার্টিফিকেট ব্যবস্থাপনা', 'Digital Certificates'),
    notices: t('নোটিশ বোর্ড', 'Notice Management'),
    reports: t('রিপোর্ট ও বিশ্লেষণ', 'Analytics'),
    roles: t('অ্যাডমিন রোল', 'Admin Roles'),
    'audit-logs': t('অডিট লগ', 'Audit Logs'),
    settings: t('অ্যাডমিন সেটিংস', 'Admin Settings'),
  };

  const hasSectionAccess = canAccessAdminSection(adminRole, subpath);

  return (
    <AdminLayout title={sectionTitles[subpath] || t('অ্যাডমিন প্যানেল', 'Admin Panel')}>
      {!hasSectionAccess ? (
        <div className="rounded-xl border border-amber-500/30 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-2">
          <p className="font-display text-base font-bold">
            {t('এই সেকশনে আপনার রোলের অনুমতি নেই', 'Access Restricted for Your Role')}
          </p>
          <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
            {t(`বর্তমান রোল: ${adminRole}`, `Assigned role: ${adminRole}`)}
          </p>
        </div>
      ) : (
        <>
          {subpath === '' && <AdminOverviewSection actor={actor} />}
          {subpath === 'students' && <AdminStudentsSection actor={actor} />}
          {subpath === 'classes' && <AdminClassesSection actor={actor} />}
          {subpath === 'groups' && <AdminGroupsSection actor={actor} />}
          {subpath === 'subjects' && <AdminSubjectsSection actor={actor} />}
          {subpath === 'books' && <AdminBooksSection actor={actor} />}
          {subpath === 'chapters' && <AdminChaptersAndTopicsSection actor={actor} mode="chapters" />}
          {subpath === 'topics' && <AdminChaptersAndTopicsSection actor={actor} mode="topics" />}
          {subpath === 'english-ssc' && <AdminSscEnglishSection actor={actor} />}
          {subpath === 'questions' && <AdminMcqSection actor={actor} />}
          {subpath === 'cq' && <AdminCqAndBoardSection actor={actor} mode="cq" />}
          {subpath === 'board-questions' && <AdminCqAndBoardSection actor={actor} mode="board" />}
          {subpath === 'ecosystem' && <AdminEcosystemSection actor={actor} />}
          {subpath === 'moderation' && <AdminModerationSection actor={actor} />}
          {subpath === 'support' && <AdminSupportAndSecuritySection actor={actor} />}
          {subpath === 'certificates' && <AdminCertificatesSection actor={actor} />}
          {subpath === 'exams' && <AdminExamsSection actor={actor} />}
          {subpath === 'notices' && <AdminNoticesSection actor={actor} />}
          {subpath === 'reports' && <AdminReportsSection />}
          {subpath === 'roles' && <AdminRolesSection actor={actor} />}
          {subpath === 'audit-logs' && <AdminAuditLogsSection />}
          {subpath === 'settings' && <AdminPlatformSettingsSection actor={actor} role={adminRole} />}
        </>
      )}
    </AdminLayout>
  );
}

function AdminOverviewSection({ actor }: { actor: { uid: string; email: string; canEditContent: boolean } }) {
  const { t } = useLanguage();
  const [metrics, setMetrics] = useState({ totalStudents: 0, totalMcq: 0, totalCq: 0, totalExams: 0 });
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  const load = async () => {
    try {
      const [m, l] = await Promise.all([fetchAdminDashboardMetrics(), fetchAuditLogs()]);
      setMetrics(m);
      setLogs(l.slice(0, 6));
    } catch (err) {
      console.error(err);
    }
  };
  useEffect(() => {
    void load();
  }, []);

  const handleSeed = async () => {
    if (!actor.canEditContent || seeding) return;
    setSeeding(true);
    setSeedMessage(null);
    try {
      await seedStarterHscCurriculum({ uid: actor.uid, email: actor.email });
      setSeedMessage(t('সকল Class 6–12 বিষয়, অধ্যায়, MCQ, CQ, বোর্ড প্রশ্ন ও মডেল টেস্ট সফলভাবে সিংক হয়েছে।', 'Full Class 6–12 NCTB curriculum & board bank synced successfully.'));
      void load();
    } catch (err) {
      console.error(err);
      setSeedMessage(t('সিড করার সময় ত্রুটি ঘটেছে।', 'Failed to seed curriculum pack.'));
    } finally {
      setSeeding(false);
    }
  };

  const handleExportJson = async () => {
    if (exporting) return;
    setExporting(true);
    setSeedMessage(null);
    try {
      const backup = await exportFullCurriculumBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rh-learn-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setSeedMessage(t('সম্পূর্ণ ডাটাবেজ JSON ব্যাকআপ ডাউনলোড সম্পন্ন হয়েছে।', 'Full curriculum JSON backup downloaded.'));
    } catch (err) {
      console.error(err);
      setSeedMessage(t('ব্যাকআপ ডাউনলোড ব্যর্থ হয়েছে।', 'Backup export failed.'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t('নিবন্ধিত শিক্ষার্থী', 'Registered Students'), val: metrics.totalStudents },
          { label: t('মোট MCQ প্রশ্ন', 'Total MCQs'), val: metrics.totalMcq },
          { label: t('মোট CQ প্রশ্ন', 'Total CQs'), val: metrics.totalCq },
          { label: t('মোট মডেল টেস্ট', 'Total Exams'), val: metrics.totalExams },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-1.5">
            <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{kpi.label}</p>
            <p className="font-mono text-2xl font-semibold tabular-nums">{kpi.val}</p>
          </div>
        ))}
      </div>

      {actor.canEditContent && (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold">
              {t('পূর্ণাঙ্গ Class 6–12 NCTB প্রশ্নব্যাংক, বোর্ড ডাটা ও ব্যাকআপ', 'Class 6–12 NCTB Bank Sync & JSON Backup')}
            </h2>
            <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
              {t(
                'সকল Class 6–12 বিষয়, অধ্যায়, MCQ, CQ, বোর্ড প্রশ্ন ও মডেল টেস্ট এক ক্লিকে সিংক অথবা সম্পূর্ণ JSON ব্যাকআপ নিন।',
                'Sync starter Class 6–12 subjects, chapters, lessons, MCQs, CQs, board questions, and model tests or export a full JSON backup.'
              )}
            </p>
            {seedMessage && <p className="text-xs font-medium text-[#203A32] dark:text-[#D8B878]">{seedMessage}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={exporting}
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold whitespace-nowrap min-h-[40px] disabled:opacity-50"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{exporting ? t('ডাউনলোড হচ্ছে...', 'Exporting...') : t('JSON ব্যাকআপ', 'Export JSON')}</span>
            </button>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold whitespace-nowrap min-h-[40px] disabled:opacity-50"
            >
              <Database className="w-4 h-4" aria-hidden="true" />
              <span>{seeding ? t('যুক্ত হচ্ছে...', 'Syncing...') : t('সম্পূর্ণ ব্যাংক সিংক করুন', 'Sync Class 6–12 Bank')}</span>
            </button>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-3">
        <h2 className="font-display text-base font-semibold">{t('সাম্প্রতিক অডিট লগ', 'Recent Admin Activity')}</h2>
        {logs.length === 0 ? (
          <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">{t('কোনো লগ নেই।', 'No audit logs yet.')}</p>
        ) : (
          <ul className="divide-y divide-[#202824]/10 dark:divide-white/10 text-xs">
            {logs.map((l) => (
              <li key={l.id} className="py-2.5 flex items-center justify-between gap-4">
                <span>
                  <strong>{l.action}</strong> · {l.summary}
                </span>
                <span className="text-[#202824]/60 dark:text-[#F2EFE9]/60 font-mono shrink-0">
                  {l.actorEmail}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function AdminStudentsSection({ actor }: { actor: { uid: string; email: string; isSuperAdmin: boolean } }) {
  const { t, lang } = useLanguage();
  const { resetPassword } = useAuth();
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [groupFilter, setGroupFilter] = useState('all');

  const [inspectedStudent, setInspectedStudent] = useState<UserProfile | null>(null);
  const [inspectLoading, setInspectLoading] = useState(false);
  const [inspectData, setInspectData] = useState<{
    lb: LeaderboardProfile | null;
    sessions: PracticeSession[];
    attempts: ExamAttempt[];
    customExams: CustomExamRecord[];
    progress: SubjectProgressRecord[];
  } | null>(null);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const [classRequests, setClassRequests] = useState<ClassChangeRequest[]>([]);
  const [reviewingReqId, setReviewingReqId] = useState<string | null>(null);
  const [reqNotice, setReqNotice] = useState<string | null>(null);

  useModalOverlayLock(Boolean(inspectedStudent), () => setInspectedStudent(null), {
    lockRoot: true,
  });

  const load = () => {
    void fetchAllStudents().then(setStudents).catch(console.error);
    if (actor.isSuperAdmin) {
      void fetchAllClassChangeRequests().then(setClassRequests).catch(console.error);
    }
  };
  useEffect(load, []);

  const handleReviewRequest = async (req: ClassChangeRequest, decision: 'approved' | 'rejected') => {
    setReviewingReqId(req.id);
    setReqNotice(null);
    try {
      await reviewClassChangeRequest({
        request: req,
        decision,
        actor: { uid: actor.uid, email: actor.email },
      });
      setReqNotice(
        decision === 'approved'
          ? t('অনুমোদিত হয়েছে ও শিক্ষার্থীর শ্রেণি আপডেট হয়েছে।', 'Approved & student class updated.')
          : t('আবেদন বাতিল করা হয়েছে।', 'Request rejected.')
      );
      load();
    } catch (err) {
      console.error(err);
      setReqNotice(t('আপডেট করা যায়নি।', 'Action failed.'));
    } finally {
      setReviewingReqId(null);
    }
  };

  const handleInspectStudent = async (s: UserProfile) => {
    setInspectedStudent(s);
    setInspectLoading(true);
    setInspectData(null);
    setResetNotice(null);
    try {
      const [lb, sessions, attempts, customExams, progress] = await Promise.all([
        fetchMyLeaderboardProfile(s.uid).catch(() => null),
        fetchPracticeSessions(s.uid).catch(() => []),
        fetchUserExamAttempts(s.uid).catch(() => []),
        fetchCustomExamResults(s.uid).catch(() => []),
        fetchSubjectProgress(s.uid).catch(() => []),
      ]);
      setInspectData({ lb, sessions, attempts, customExams, progress });
    } finally {
      setInspectLoading(false);
    }
  };

  const filtered = students.filter((s) => {
    const sClass = s.classId || academicYearToClassId(s.academicYear);
    if (classFilter !== 'all' && sClass !== classFilter) return false;
    if (groupFilter !== 'all' && s.groupId !== groupFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.phoneNumber || '').toLowerCase().includes(q) ||
        (s.collegeName || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeCount = students.filter((s) => s.status === 'active').length;
  const recent7dCount = students.filter((s) => {
    if (!s.createdAt) return false;
    const ms = new Date(s.createdAt).getTime();
    return !Number.isNaN(ms) && Date.now() - ms <= 7 * 86_400_000;
  }).length;

  const pendingRequests = classRequests.filter((r) => r.status === 'pending');

  return (
    <div className="space-y-4">
      {actor.isSuperAdmin && classRequests.length > 0 && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-sm font-bold">
              {t('শ্রেণি পরিবর্তনের আবেদন', 'Class Change Requests')} ({pendingRequests.length})
            </h2>
            {reqNotice && (
              <span className="text-xs font-medium text-[#203A32] dark:text-[#D8B878]">{reqNotice}</span>
            )}
          </div>
          <div className="space-y-2">
            {classRequests.slice(0, 12).map((req) => (
              <div
                key={req.id}
                className="p-3 rounded-lg bg-white/90 dark:bg-[#17211D]/90 border border-[#202824]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="font-semibold">
                    {req.studentName}{' '}
                    <span className="font-normal opacity-70">({req.studentEmail || req.userId.slice(0, 6)})</span>
                  </p>
                  <p>
                    <span className="opacity-70">{req.currentClassId} ({req.currentGroupId})</span>
                    {' → '}
                    <strong>{req.requestedClassId} ({req.requestedGroupId})</strong>
                  </p>
                  <p className="opacity-75 truncate max-w-md">{req.reason}</p>
                </div>
                {req.status === 'pending' ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={reviewingReqId === req.id}
                      onClick={() => void handleReviewRequest(req, 'approved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold disabled:opacity-50"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('অনুমোদন', 'Approve')}</span>
                    </button>
                    <button
                      type="button"
                      disabled={reviewingReqId === req.id}
                      onClick={() => void handleReviewRequest(req, 'rejected')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-600/30 text-red-700 dark:text-red-300 font-semibold disabled:opacity-50"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('বাতিল', 'Reject')}</span>
                    </button>
                  </div>
                ) : (
                  <span
                    className={`font-semibold shrink-0 ${
                      req.status === 'approved'
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-red-700 dark:text-red-300'
                    }`}
                  >
                    {req.status === 'approved' ? t('অনুমোদিত', 'Approved') : t('বাতিল', 'Rejected')}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4">
          <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('মোট শিক্ষার্থী', 'Total Students')}</p>
          <p className="font-mono text-2xl font-bold tabular-nums">{students.length}</p>
        </div>
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4">
          <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('সক্রিয় অ্যাকাউন্ট', 'Active Students')}</p>
          <p className="font-mono text-2xl font-bold tabular-nums">{activeCount}</p>
        </div>
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4">
          <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('নতুন নিবন্ধন (৭ দিন)', 'New (7 Days)')}</p>
          <p className="font-mono text-2xl font-bold tabular-nums">{recent7dCount}</p>
        </div>
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4">
          <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('ফিল্টার ফলাফল', 'Filtered Match')}</p>
          <p className="font-mono text-2xl font-bold tabular-nums">{filtered.length}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          placeholder={t('নাম, ইমেইল, মোবাইল বা প্রতিষ্ঠান খুঁজুন...', 'Search name, email, phone, or institution...')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm min-w-[240px] flex-1"
        />
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
        >
          <option value="all">{t('সকল শ্রেণি (৬–১২)', 'All Classes (6–12)')}</option>
          {ALL_CLASS_OPTIONS.map((cls) => (
            <option key={cls.id} value={cls.id}>
              {lang === 'bn' ? cls.nameBn : cls.nameEn}
            </option>
          ))}
        </select>
        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
        >
          <option value="all">{t('সকল বিভাগ', 'All Groups')}</option>
          <option value="general">General (Class 6–8)</option>
          <option value="science">Science</option>
          <option value="humanities">Humanities</option>
          <option value="business-studies">Business Studies</option>
        </select>
      </div>

      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
        {filtered.length === 0 ? (
          <p className="p-6 text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">{t('কোনো শিক্ষার্থী পাওয়া যায়নি।', 'No students found.')}</p>
        ) : (
          filtered.map((s) => (
            <div key={s.uid} className="p-4 flex flex-wrap items-center justify-between gap-4 text-sm">
              <div className="space-y-0.5 min-w-0">
                <p className="font-semibold">
                  {s.fullName}{' '}
                  <span className="text-xs font-normal text-[#315B4D] dark:text-[#D8B878]">
                    ({s.academicYear || s.classId || '—'} · {s.groupId || '—'})
                  </span>
                </p>
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 truncate">
                  {s.email} {s.phoneNumber ? `· ${s.phoneNumber}` : ''} · {s.educationBoard || '—'} ·{' '}
                  {s.collegeName || t('প্রতিষ্ঠান উল্লেখ নেই', 'No institution')} · {s.status}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleInspectStudent(s)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('বিস্তারিত দেখুন', 'Inspect Details')}</span>
                </button>
                {actor.isSuperAdmin && (
                  <button
                    type="button"
                    onClick={async () => {
                      await toggleStudentAccountStatus(
                        s.uid,
                        s.status === 'active' ? 'disabled' : 'active',
                        actor
                      );
                      load();
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium"
                  >
                    {s.status === 'active' ? t('নিষ্ক্রিয় করুন', 'Disable') : t('সক্রিয় করুন', 'Reactivate')}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {inspectedStudent &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setInspectedStudent(null)}
            className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-xl border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5 max-h-[90vh] overflow-y-auto overscroll-contain shadow-2xl"
            >
            <div className="flex items-start justify-between gap-4 border-b border-[#202824]/10 dark:border-white/10 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold">{inspectedStudent.fullName}</h3>
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 font-mono">
                  UID: {inspectedStudent.uid} · {inspectedStudent.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedStudent(null)}
                aria-label={t('বন্ধ করুন', 'Close')}
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-lg border border-[#203A32]/15 dark:border-[#D8B878]/20 bg-[#F7F5F0] dark:bg-[#101714] p-3 text-xs text-[#202824]/80 dark:text-[#F2EFE9]/80">
              {t(
                'নিরাপত্তা নীতি: শিক্ষার্থীর পাসওয়ার্ড বা পাসওয়ার্ড হ্যাশ কখনো সংরক্ষণ বা প্রদর্শন করা হয় না। প্রয়োজনে নিচে নিরাপদ পাসওয়ার্ড রিসেট ইমেইল পাঠাতে পারেন।',
                'Security Policy: Passwords and hashes are never stored or displayed. You can trigger a secure password reset email below.'
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {[
                [t('পূর্ণ নাম', 'Full Name'), inspectedStudent.fullName],
                [t('ইমেইল', 'Email'), inspectedStudent.email],
                [t('মোবাইল নম্বর', 'Mobile Number'), inspectedStudent.phoneNumber || '—'],
                [t('শ্রেণি', 'Class'), `${inspectedStudent.academicYear || '—'} (${inspectedStudent.classId || '—'})`],
                [t('বিভাগ', 'Group'), inspectedStudent.groupId || '—'],
                [t('শিক্ষা বোর্ড', 'Board'), inspectedStudent.educationBoard || '—'],
                [t('প্রতিষ্ঠান', 'Institution'), inspectedStudent.collegeName || '—'],
                [t('শিক্ষাবর্ষ / সেশন', 'Session'), inspectedStudent.sessionYear || '—'],
                [t('দৈনিক লক্ষ্য', 'Daily Target'), `${inspectedStudent.dailyTargetMinutes ?? 30} min`],
                [t('অ্যাকাউন্ট রোল ও অবস্থা', 'Role & Status'), `${inspectedStudent.accountRole || 'student'} · ${inspectedStudent.status}`],
                [t('রেফারেল কোড / রেফারার', 'Referral / Referred By'), `${inspectedStudent.referralCode || '—'} / ${inspectedStudent.referredBy || '—'}`],
                [t('প্যারেন্ট লিংক কোড', 'Parent Link Code'), inspectedStudent.parentLinkCode || '—'],
                [t('নিবন্ধনের তারিখ', 'Registered At'), inspectedStudent.createdAt ? new Date(inspectedStudent.createdAt).toLocaleString() : '—'],
                [t('সর্বশেষ আপডেট', 'Last Updated'), inspectedStudent.updatedAt ? new Date(inspectedStudent.updatedAt).toLocaleString() : '—'],
              ].map(([label, val]) => (
                <div key={String(label)} className="p-2.5 rounded-lg bg-[#F7F5F0]/70 dark:bg-[#101714]/70">
                  <p className="text-[11px] text-[#202824]/60 dark:text-[#F2EFE9]/60">{label}</p>
                  <p className="font-medium break-all mt-0.5">{val}</p>
                </div>
              ))}
            </div>

            {actor.isSuperAdmin && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#202824]/10 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold">{t('রোল পরিবর্তন:', 'Role:')}</label>
                  <select
                    value={inspectedStudent.accountRole || 'student'}
                    onChange={async (e) => {
                      const nextRole = e.target.value as AccountRole;
                      await updateStudentAccountRole(inspectedStudent.uid, nextRole, actor);
                      setInspectedStudent({ ...inspectedStudent, accountRole: nextRole });
                      load();
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
                  >
                    <option value="student">student</option>
                    <option value="teacher">teacher</option>
                    <option value="parent">parent</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await resetPassword(inspectedStudent.email);
                      setResetNotice(t('নিরাপদ পাসওয়ার্ড রিসেট ইমেইল পাঠানো হয়েছে।', 'Password reset email sent safely.'));
                    } catch (err) {
                      setResetNotice(formatFirebaseAuthError(err, t).message);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#202824]/20 dark:border-white/20 text-xs font-semibold"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('পাসওয়ার্ড রিসেট লিংক পাঠান', 'Send Password Reset Email')}</span>
                </button>
              </div>
            )}

            {resetNotice && (
              <p className="text-xs font-medium text-[#203A32] dark:text-[#D8B878]">{resetNotice}</p>
            )}

            <div className="space-y-2 pt-2 border-t border-[#202824]/10 dark:border-white/10">
              <h4 className="font-display text-sm font-bold">{t('শিক্ষার্থীর অগ্রগতি ও পরীক্ষার ফলাফল', 'Study Progress & Exam History')}</h4>
              {inspectLoading ? (
                <div className="h-20 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] animate-pulse" />
              ) : inspectData ? (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="p-2.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                      <p className="opacity-65">XP</p>
                      <p className="font-mono font-bold text-base">{inspectData.lb?.xp ?? 0}</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                      <p className="opacity-65">{t('স্ট্রীক', 'Streak')}</p>
                      <p className="font-mono font-bold text-base">{inspectData.lb?.streakDays ?? 0}d</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                      <p className="opacity-65">{t('প্র্যাকটিস সেশন', 'MCQ Sessions')}</p>
                      <p className="font-mono font-bold text-base">{inspectData.sessions.length}</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                      <p className="opacity-65">{t('পরীক্ষা (মডেল+কাস্টম)', 'Exams Taken')}</p>
                      <p className="font-mono font-bold text-base">
                        {inspectData.attempts.length + inspectData.customExams.length}
                      </p>
                    </div>
                  </div>
                  {inspectData.attempts.length > 0 && (
                    <div className="space-y-1">
                      <p className="font-semibold">{t('সাম্প্রতিক মডেল টেস্ট', 'Recent Model Tests')}</p>
                      {inspectData.attempts.slice(0, 4).map((a) => (
                        <div key={a.id} className="flex justify-between p-2 rounded bg-[#F7F5F0]/60 dark:bg-[#101714]/60">
                          <span className="font-mono">{a.examId}</span>
                          <span className="font-mono font-semibold">
                            Score: {a.score ?? 0} · {a.correctCount ?? 0}✓ / {a.wrongCount ?? 0}✕
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  {inspectData.progress.length > 0 && (
                    <div className="space-y-1">
                      <p className="font-semibold">{t('বিষয়ভিত্তিক অগ্রগতি', 'Subject Mastery')}</p>
                      {inspectData.progress.slice(0, 5).map((p) => (
                        <div key={p.id} className="flex justify-between p-2 rounded bg-[#F7F5F0]/60 dark:bg-[#101714]/60">
                          <span className="font-mono">{p.subjectId}</span>
                          <span className="font-mono">
                            {p.totalCorrect}/{p.totalAttempted} ({p.totalAttempted > 0 ? Math.round((p.totalCorrect / p.totalAttempted) * 100) : 0}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

function AdminExamsSection({ actor }: { actor: { uid: string; email: string; canEditExams: boolean } }) {
  const { t } = useLanguage();
  const [exams, setExams] = useState<Exam[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [mcqs, setMcqs] = useState<McqQuestion[]>([]);

  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [groupId, setGroupId] = useState<HscGroupId>('science');
  const [examCategory, setExamCategory] = useState<ExamCategory>('subject');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [totalMarks, setTotalMarks] = useState(25);
  const [negativeMarking, setNegativeMarking] = useState(0.25);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [isPublished, setIsPublished] = useState(true);
  const [savingExam, setSavingExam] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = async () => {
    const [ex, subjs, qs] = await Promise.all([
      fetchExams(true),
      fetchSubjects(true),
      fetchMcqQuestions({ includeDrafts: true }),
    ]);
    setExams(ex);
    setSubjects(subjs);
    setMcqs(qs);
    if (!subjectId && subjs.length > 0) setSubjectId(subjs[0].id);
  };
  useEffect(() => {
    void load();
  }, []);

  const subjectQuestions = mcqs.filter((q) => !subjectId || q.subjectId === subjectId);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.canEditExams || savingExam || !title.trim() || !subjectId) return;
    setSavingExam(true);
    setFeedback(null);
    const now = new Date();
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const chosenIds =
      selectedQuestionIds.length > 0
        ? selectedQuestionIds
        : subjectQuestions.slice(0, 20).map((q) => q.id);

    try {
      await upsertExam(
        {
          id: '',
          title: title.trim(),
          instructions: instructions.trim(),
          subjectId,
          groupId,
          examCategory,
          questionIds: chosenIds,
          durationMinutes,
          totalMarks,
          negativeMarkingPerWrong: negativeMarking,
          availableFrom: now.toISOString(),
          availableUntil: nextMonth.toISOString(),
          resultReleaseAt: now.toISOString(),
          isPublished,
        },
        true,
        actor
      );
      setTitle('');
      setInstructions('');
      setSelectedQuestionIds([]);
      setFeedback(t('মডেল টেস্ট তৈরি হয়েছে।', 'Model test created.'));
      void load();
    } catch (err) {
      console.error(err);
      setFeedback(t('মডেল টেস্ট সংরক্ষণে ত্রুটি ঘটেছে।', 'Could not save model test.'));
    } finally {
      setSavingExam(false);
    }
  };

  return (
    <div className="space-y-6">
      {actor.canEditExams && (
        <form onSubmit={handleSave} className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4">
          <h2 className="font-display text-base font-semibold">{t('নতুন মডেল টেস্ট তৈরি করুন', 'Create Model Test')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input type="text" placeholder={t('পরীক্ষার শিরোনাম', 'Exam Title')} value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
            <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.nameBn}</option>)}
            </select>
            <select value={groupId} onChange={(e) => setGroupId(e.target.value as HscGroupId)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
              <option value="general">General (Class 6–8)</option>
              <option value="science">Science</option>
              <option value="humanities">Humanities</option>
              <option value="business-studies">Business Studies</option>
            </select>
            <select value={examCategory} onChange={(e) => setExamCategory(e.target.value as ExamCategory)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
              <option value="ssc_model">SSC Model Test</option>
              <option value="unit_test">Unit Test</option>
              <option value="chapter">Chapter Test</option>
              <option value="revision">Revision Test</option>
              <option value="half_yearly">Half-Yearly</option>
              <option value="pre_test">Pre-Test</option>
              <option value="test_exam">Test Exam</option>
              <option value="subject">Subject Test</option>
              <option value="full_syllabus">Full Syllabus</option>
              <option value="board_prep">Board Prep</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input type="number" min={1} max={300} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} placeholder="Duration (min)" className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
            <input type="number" min={1} max={500} value={totalMarks} onChange={(e) => setTotalMarks(Number(e.target.value))} placeholder="Total Marks" className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
            <input type="number" step="0.25" min={0} max={2} value={negativeMarking} onChange={(e) => setNegativeMarking(Number(e.target.value))} placeholder="Negative Mark" className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
          </div>
          <input type="text" placeholder={t('পরীক্ষার নির্দেশনা', 'Exam instructions')} value={instructions} onChange={(e) => setInstructions(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
          <div className="space-y-1.5 max-h-40 overflow-y-auto p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
            <p className="text-xs font-semibold">{t('প্রশ্ন নির্বাচন করুন (খালি রাখলে এই বিষয়ের প্রথম ২০টি প্রশ্ন যুক্ত হবে)', 'Select Questions (optional — defaults to first 20 of subject)')}</p>
            {subjectQuestions.map((q) => (
              <label key={q.id} className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={selectedQuestionIds.includes(q.id)}
                  onChange={() =>
                    setSelectedQuestionIds((prev) =>
                      prev.includes(q.id) ? prev.filter((x) => x !== q.id) : [...prev, q.id]
                    )
                  }
                />
                <span className="truncate">{q.questionText}</span>
              </label>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
              <span>{t('প্রকাশিত', 'Published')}</span>
            </label>
            <button type="submit" disabled={savingExam} className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50">
              {savingExam ? t('সংরক্ষণ হচ্ছে...', 'Saving...') : t('পরীক্ষা সংরক্ষণ করুন', 'Save Exam')}
            </button>
          </div>
          {feedback && <p className="text-xs text-[#203A32] dark:text-[#D8B878]">{feedback}</p>}
        </form>
      )}

      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
        {exams.map((ex) => (
          <div key={ex.id} className="p-4 flex items-center justify-between gap-4 text-sm">
            <div>
              <p className="font-semibold">{ex.title}</p>
              <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
                {(ex.examCategory || 'subject').toUpperCase()} · {ex.durationMinutes} min · {ex.totalMarks} marks · {ex.questionIds.length} Qs · {ex.isPublished ? 'Published' : 'Draft'}
              </p>
            </div>
            {actor.canEditExams && (
              <button
                type="button"
                onClick={async () => {
                  await upsertExam({ ...ex, isPublished: !ex.isPublished }, false, actor);
                  void load();
                }}
                className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium shrink-0"
              >
                {ex.isPublished ? t('ড্রাফট করুন', 'Unpublish') : t('প্রকাশ করুন', 'Publish')}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminNoticesSection({ actor }: { actor: { uid: string; email: string; canEditContent: boolean } }) {
  const { t } = useLanguage();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<'academic' | 'exam' | 'announcement'>('academic');
  const [isPublished, setIsPublished] = useState(true);

  const load = () => void fetchNotices(true).then(setNotices).catch(console.error);
  useEffect(load, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.canEditContent || !title.trim() || !body.trim()) return;
    await upsertNotice({ id: '', title, body, category, isPublished, publishedAt: new Date().toISOString() }, true, actor);
    setTitle('');
    setBody('');
    load();
  };

  return (
    <div className="space-y-6">
      {actor.canEditContent && (
        <form onSubmit={handleSave} className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold">{t('নতুন নোটিশ প্রকাশ করুন', 'Publish Notice')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" placeholder={t('নোটিশের শিরোনাম', 'Notice title')} value={title} onChange={(e) => setTitle(e.target.value)} className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
            <select value={category} onChange={(e) => setCategory(e.target.value as 'academic' | 'exam' | 'announcement')} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
              <option value="academic">Academic</option>
              <option value="exam">Exam</option>
              <option value="announcement">Announcement</option>
            </select>
          </div>
          <textarea rows={3} placeholder={t('নোটিশের বিস্তারিত...', 'Notice details...')} value={body} onChange={(e) => setBody(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
              <span>{t('প্রকাশিত', 'Published')}</span>
            </label>
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold">
              {t('নোটিশ সংরক্ষণ করুন', 'Save Notice')}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
        {notices.map((n) => (
          <div key={n.id} className="p-4 flex items-start justify-between gap-4 text-sm">
            <div>
              <p className="font-semibold">{n.title}</p>
              <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">{n.body}</p>
            </div>
            {actor.canEditContent && (
              <button
                type="button"
                onClick={async () => {
                  await deleteNoticeDoc(n.id, actor);
                  load();
                }}
                className="text-red-700 dark:text-red-400 shrink-0"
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

function AdminReportsSection() {
  const { t } = useLanguage();
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [students, setStudents] = useState<UserProfile[]>([]);

  useEffect(() => {
    void Promise.all([fetchAllExamAttemptsAdmin(), fetchAllStudents()])
      .then(([atts, studs]) => {
        setAttempts(atts.filter((a) => a.status === 'submitted'));
        setStudents(studs);
      })
      .catch(console.error);
  }, []);

  const avgScore =
    attempts.length > 0
      ? Math.round((attempts.reduce((s, a) => s + (a.score || 0), 0) / attempts.length) * 10) / 10
      : 0;

  const handleExportCsv = () => {
    const header = ['AttemptID', 'ExamID', 'UserID', 'Score', 'Correct', 'Wrong', 'Unanswered', 'SubmittedAt'];
    const rows = attempts.map((a) => [
      a.id,
      a.examId,
      a.userId,
      String(a.score ?? 0),
      String(a.correctCount ?? 0),
      String(a.wrongCount ?? 0),
      String(a.unansweredCount ?? 0),
      a.submittedAt || '',
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rh-learn-exam-results-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5">
          <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('সক্রিয় শিক্ষার্থী', 'Active Students')}</p>
          <p className="font-mono text-2xl font-semibold tabular-nums">
            {students.filter((s) => s.status === 'active').length}
          </p>
        </div>
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5">
          <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('মোট জমাকৃত পরীক্ষা', 'Submitted Exams')}</p>
          <p className="font-mono text-2xl font-semibold tabular-nums">{attempts.length}</p>
        </div>
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5">
          <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('গড় পরীক্ষার নম্বর', 'Average Exam Score')}</p>
          <p className="font-mono text-2xl font-semibold tabular-nums">{avgScore}</p>
        </div>
      </div>

      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
        <h3 className="font-display text-sm font-semibold">
          {t('শ্রেণি-ভিত্তিক শিক্ষার্থী বণ্টন (৬ষ্ঠ–১২শ)', 'Class-wise Student Distribution (Class 6–12)')}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {ALL_CLASS_OPTIONS.map((cls) => {
            const count = students.filter(
              (s) => (s.classId || academicYearToClassId(s.academicYear)) === cls.id
            ).length;
            return (
              <div
                key={cls.id}
                className="rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0] dark:bg-[#101714] px-3 py-2.5"
              >
                <p className="text-[11px] font-medium text-[#202824]/70 dark:text-[#F2EFE9]/70 truncate">
                  {t(cls.nameBn, cls.nameEn)}
                </p>
                <p className="font-mono text-lg font-semibold tabular-nums mt-0.5">{count}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 flex items-center justify-between gap-4">
        <div className="text-sm">
          <p className="font-semibold">{t('পরীক্ষার ফলাফল CSV এক্সপোর্ট', 'Export Exam Results CSV')}</p>
          <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
            {t('জমাকৃত সকল মডেল টেস্টের ফলাফল স্প্রেডশিট ফরম্যাটে ডাউনলোড করুন।', 'Download all submitted model test scores for offline analysis.')}
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold shrink-0"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>{t('CSV ডাউনলোড', 'Download CSV')}</span>
        </button>
      </div>
    </div>
  );
}

function AdminRolesSection({ actor }: { actor: { uid: string; email: string; isSuperAdmin: boolean } }) {
  const { t } = useLanguage();
  const [roles, setRoles] = useState<AdminRoleRecord[]>([]);
  const [targetUid, setTargetUid] = useState('');
  const [targetEmail, setTargetEmail] = useState('');
  const [role, setRole] = useState<AdminRoleType>('content_manager');

  const load = () => void fetchAdminRoles().then(setRoles).catch(console.error);
  useEffect(load, []);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.isSuperAdmin || !targetUid.trim() || !targetEmail.trim()) return;
    await assignAdminRole(targetUid.trim(), targetEmail.trim(), role, actor);
    setTargetUid('');
    setTargetEmail('');
    load();
  };

  return (
    <div className="space-y-6">
      {actor.isSuperAdmin && (
        <form onSubmit={handleAssign} className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold">{t('অ্যাডমিন রোল প্রদান', 'Assign Admin Role')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input type="text" placeholder="Firebase User UID" value={targetUid} onChange={(e) => setTargetUid(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
            <input type="email" placeholder="User Email" value={targetEmail} onChange={(e) => setTargetEmail(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
            <select value={role} onChange={(e) => setRole(e.target.value as AdminRoleType)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="content_manager">Content Manager</option>
              <option value="question_manager">Question Manager</option>
              <option value="teacher">Teacher</option>
              <option value="moderator">Moderator</option>
              <option value="support_manager">Support Manager</option>
              <option value="analyst">Analyst</option>
              <option value="exam_manager">Exam Manager</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold">
            {t('রোল সংরক্ষণ', 'Assign Role')}
          </button>
        </form>
      )}

      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
        {roles.map((r) => (
          <div key={r.uid} className="p-4 flex items-center justify-between gap-4 text-sm">
            <div>
              <p className="font-semibold">{r.email}</p>
              <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60 font-mono">
                {r.role} · UID: {r.uid}
              </p>
            </div>
            {actor.isSuperAdmin && (
              <button
                type="button"
                onClick={async () => {
                  await revokeAdminRole(r.uid, actor);
                  load();
                }}
                className="text-xs text-red-700 dark:text-red-400 hover:underline"
              >
                {t('রোল বাতিল', 'Revoke')}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminAuditLogsSection() {
  const { t } = useLanguage();
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    void fetchAuditLogs().then(setLogs).catch(console.error);
  }, []);

  return (
    <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
      {logs.length === 0 ? (
        <p className="p-6 text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">{t('কোনো অডিট লগ পাওয়া যায়নি।', 'No audit logs recorded.')}</p>
      ) : (
        logs.map((l) => (
          <div key={l.id} className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="space-y-0.5">
              <p className="font-semibold text-sm">{l.action}</p>
              <p className="text-[#202824]/75 dark:text-[#F2EFE9]/75">{l.summary}</p>
            </div>
            <div className="text-right font-mono text-[#202824]/60 dark:text-[#F2EFE9]/60">
              <p>{l.actorEmail}</p>
              <p>{l.createdAt ? new Date(l.createdAt).toLocaleString() : ''}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
