import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Lock,
  Plus,
  Trash2,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  deleteAssignment,
  fetchAssignments,
  fetchAssignmentSubmissions,
  fetchSubjects,
  gradeAssignmentSubmission,
  upsertAssignment,
} from '../../services/firestoreService';
import { ALL_CLASS_OPTIONS, SCHOOL_SUBJECTS_PACK } from '../../data/schoolCurriculumPack';
import {
  AcademicClassId,
  AssignmentSubmission,
  HscGroupId,
  Subject,
  TeacherAssignment,
} from '../../types';

export function TeacherPortalPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile, adminRole } = useAuth();

  const isAuthorized =
    adminRole === 'teacher' || adminRole === 'admin' || adminRole === 'super_admin';

  const [loading, setLoading] = useState(true);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);

  const [classId, setClassId] = useState<AcademicClassId>('hsc-1st');
  const [groupId, setGroupId] = useState<HscGroupId>('science');
  const [subjectId, setSubjectId] = useState('');
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [maxScore, setMaxScore] = useState(20);
  const [saving, setSaving] = useState(false);

  const [scoreDrafts, setScoreDrafts] = useState<Record<string, number>>({});
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const dbSubjs = await fetchSubjects(false).catch(() => []);
      const map = new Map<string, Subject>();
      SCHOOL_SUBJECTS_PACK.forEach((s) => map.set(s.id, { ...s, createdAt: '', updatedAt: '' }));
      dbSubjs.forEach((s) => map.set(s.id, s));
      const allSubjs = Array.from(map.values());
      setSubjects(allSubjs);
      if (allSubjs.length > 0 && !subjectId) setSubjectId(allSubjs[0].id);

      const [asgnList, subList] = await Promise.all([
        fetchAssignments(true).catch(() => []),
        fetchAssignmentSubmissions({ isTeacherOrAdmin: true }).catch(() => []),
      ]);
      setAssignments(asgnList);
      setSubmissions(subList);

      const scores: Record<string, number> = {};
      const fbs: Record<string, string> = {};
      subList.forEach((s) => {
        scores[s.id] = s.score ?? 10;
        fbs[s.id] = s.teacherFeedback || '';
      });
      setScoreDrafts(scores);
      setFeedbackDrafts(fbs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthorized) {
      void loadData();
    } else {
      setLoading(false);
    }
  }, [isAuthorized]);

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !title.trim() || !instructions.trim()) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      await upsertAssignment(
        {
          id: '',
          teacherUid: firebaseUser.uid,
          teacherName: profile?.fullName || firebaseUser.email || 'Teacher',
          classId,
          groupId,
          subjectId,
          title: title.trim(),
          instructions: instructions.trim(),
          dueDate,
          maxScore,
          isPublished: true,
          updatedAt: '',
        },
        true
      );
      setTitle('');
      setInstructions('');
      setStatusMsg(t('অ্যাসাইনমেন্ট প্রকাশিত হয়েছে!', 'Assignment published!'));
      await loadData();
    } catch (err) {
      console.error(err);
      setStatusMsg(t('অ্যাসাইনমেন্ট তৈরিতে সমস্যা হয়েছে।', 'Could not create assignment.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteAssignment(id).catch(console.error);
    setAssignments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleGrade = async (sub: AssignmentSubmission) => {
    if (!firebaseUser) return;
    setGradingId(sub.id);
    setStatusMsg(null);
    try {
      await gradeAssignmentSubmission({
        submissionId: sub.id,
        score: scoreDrafts[sub.id] ?? 0,
        teacherFeedback: feedbackDrafts[sub.id] || '',
        gradedBy: profile?.fullName || firebaseUser.email || firebaseUser.uid,
      });
      setStatusMsg(t('মূল্যায়ন সংরক্ষিত হয়েছে!', 'Submission graded!'));
      await loadData();
    } catch (err) {
      console.error(err);
      setStatusMsg(t('গ্রেডিং সংরক্ষণে সমস্যা হয়েছে।', 'Could not save grade.'));
    } finally {
      setGradingId(null);
    }
  };

  const pendingCount = submissions.filter((s) => s.status === 'submitted').length;
  const gradedCount = submissions.filter((s) => s.status === 'graded').length;

  return (
    <StudentLayout
      title={t('শিক্ষক পোর্টাল ও মূল্যায়ন', 'Teacher Portal & Grading')}
      subtitle={t(
        'অ্যাসাইনমেন্ট তৈরি, শ্রেণিভিত্তিক কাজ প্রকাশ এবং শিক্ষার্থীদের উত্তর মূল্যায়ন',
        'Create class assignments and evaluate student submissions'
      )}
    >
      {!isAuthorized ? (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3 max-w-lg mx-auto">
          <Lock className="w-8 h-8 mx-auto text-amber-600" />
          <h2 className="font-display text-base font-bold">
            {t('শুধুমাত্র অনুমোদিত শিক্ষকদের জন্য', 'Authorized Teachers Only')}
          </h2>
          <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70 leading-relaxed">
            {t(
              'এই পোর্টালটি Teacher বা Academic Staff অনুমোদনপ্রাপ্ত অ্যাকাউন্টের জন্য সংরক্ষিত। শিক্ষার্থীরা স্টাডি প্ল্যানারে অ্যাসাইনমেন্ট দেখতে পারবেন।',
              'This portal requires a Teacher or authorized academic role. Students can submit assignments from the Study Planner page.'
            )}
          </p>
          <div className="flex justify-center gap-2 pt-2">
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
            >
              {t('ড্যাশবোর্ডে ফিরুন', 'Back to Dashboard')}
            </Link>
            <Link
              to="/study-planner"
              className="px-4 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
            >
              {t('স্টাডি প্ল্যানার', 'Study Planner')}
            </Link>
          </div>
        </div>
      ) : loading ? (
        <div className="h-44 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
      ) : (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: t('প্রকাশিত অ্যাসাইনমেন্ট', 'Published Assignments'), val: assignments.length },
              { label: t('মূল্যায়ন বাকি', 'Pending Review'), val: pendingCount },
              { label: t('মূল্যায়ন সম্পন্ন', 'Graded Submissions'), val: gradedCount },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-1"
              >
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{s.label}</p>
                <p className="font-mono text-2xl font-bold tabular-nums">{s.val}</p>
              </div>
            ))}
          </div>

          {statusMsg && (
            <p className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">{statusMsg}</p>
          )}

          {/* Create Assignment Form */}
          <form
            onSubmit={handleCreateAssignment}
            className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4"
          >
            <h2 className="font-display text-base font-bold flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" />
              <span>{t('নতুন অ্যাসাইনমেন্ট তৈরি করুন', 'Create New Assignment')}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">{t('শ্রেণি', 'Class')}</label>
                <select
                  value={classId}
                  onChange={(e) => setClassId(e.target.value as AcademicClassId)}
                  className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                >
                  {ALL_CLASS_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === 'bn' ? c.nameBn : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{t('বিভাগ', 'Group')}</label>
                <select
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value as HscGroupId)}
                  className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                >
                  <option value="general">{t('সকল / সাধারণ', 'General')}</option>
                  <option value="science">{t('বিজ্ঞান', 'Science')}</option>
                  <option value="humanities">{t('মানবিক', 'Humanities')}</option>
                  <option value="business-studies">{t('ব্যবসায় শিক্ষা', 'Business Studies')}</option>
                </select>
              </div>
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
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium mb-1">{t('শেষ তারিখ', 'Due Date')}</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-2 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">{t('সর্বোচ্চ নম্বর', 'Max Pts')}</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={maxScore}
                    onChange={(e) => setMaxScore(Number(e.target.value))}
                    className="w-full px-2 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('অ্যাসাইনমেন্টের শিরোনাম...', 'Assignment title...')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <textarea
              rows={3}
              required
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder={t('নির্দেশনা ও প্রশ্নসমূহ লিখুন...', 'Write assignment instructions and prompts...')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{saving ? t('প্রকাশ হচ্ছে...', 'Publishing...') : t('অ্যাসাইনমেন্ট প্রকাশ করুন', 'Publish Assignment')}</span>
            </button>
          </form>

          {/* Existing Assignments List */}
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-3">
            <h2 className="font-display text-base font-bold">
              {t(`চলমান অ্যাসাইনমেন্ট (${assignments.length})`, `Manage Assignments (${assignments.length})`)}
            </h2>
            {assignments.map((a) => (
              <div
                key={a.id}
                className="p-3.5 rounded-lg border border-[#202824]/10 dark:border-white/10 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-semibold truncate">{a.title}</p>
                  <p className="text-xs text-[#315B4D] dark:text-[#D8B878] font-mono">
                    {a.classId} · {a.groupId} · {a.subjectId} · Due {a.dueDate}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDelete(a.id)}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-500/10 shrink-0"
                  aria-label={t('মুছুন', 'Delete')}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </section>

          {/* Student Submissions Grading */}
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
            <h2 className="font-display text-base font-bold flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" />
              <span>{t(`শিক্ষার্থীদের উত্তরপত্র (${submissions.length})`, `Student Submissions (${submissions.length})`)}</span>
            </h2>
            {submissions.length === 0 ? (
              <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {t('এখনো কোনো উত্তর জমা পড়েনি।', 'No student submissions yet.')}
              </p>
            ) : (
              <div className="space-y-4">
                {submissions.map((sub) => {
                  const asgn = assignments.find((a) => a.id === sub.assignmentId);
                  return (
                    <div
                      key={sub.id}
                      className="p-4 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold">
                          {sub.studentName} · {asgn ? asgn.title : sub.assignmentId}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            sub.status === 'graded' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {sub.status === 'graded' && <CheckCircle2 className="w-3.5 h-3.5" />}
                          <span>{sub.status === 'graded' ? t('মূল্যায়িত', 'Graded') : t('অপেক্ষমাণ', 'Pending')}</span>
                        </span>
                      </div>
                      <p className="text-sm whitespace-pre-line bg-[#FFFFFF] dark:bg-[#17211D] p-3 rounded-lg border border-[#202824]/10 dark:border-white/10">
                        {sub.answerText}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                        <input
                          type="number"
                          min={0}
                          max={asgn?.maxScore || 500}
                          value={scoreDrafts[sub.id] ?? 0}
                          onChange={(e) =>
                            setScoreDrafts((prev) => ({ ...prev, [sub.id]: Number(e.target.value) }))
                          }
                          aria-label={t('নম্বর', 'Score')}
                          className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-mono"
                        />
                        <input
                          type="text"
                          value={feedbackDrafts[sub.id] || ''}
                          onChange={(e) =>
                            setFeedbackDrafts((prev) => ({ ...prev, [sub.id]: e.target.value }))
                          }
                          placeholder={t('শিক্ষকের মন্তব্য...', 'Teacher feedback...')}
                          className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs"
                        />
                        <button
                          type="button"
                          disabled={gradingId === sub.id}
                          onClick={() => void handleGrade(sub)}
                          className="px-3.5 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
                        >
                          {gradingId === sub.id ? t('সংরক্ষণ...', 'Saving...') : t('নম্বর দিন', 'Save Grade')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </StudentLayout>
  );
}
