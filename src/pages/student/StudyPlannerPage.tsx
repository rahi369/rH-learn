import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Circle,
  ClipboardList,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  checkInDailyAttendance,
  createStudyPlanItem,
  deleteStudyPlanItem,
  fetchAssignments,
  fetchAssignmentSubmissions,
  fetchAttendanceLogs,
  fetchStudyPlans,
  fetchSubjects,
  submitAssignmentAnswer,
  toggleStudyPlanComplete,
} from '../../services/firestoreService';
import { enqueueOfflineAction } from '../../services/offlineSyncService';
import { HSC_SUBJECTS_PACK } from '../../data/hscCurriculumPack';
import { SCHOOL_SUBJECTS_PACK } from '../../data/schoolCurriculumPack';
import {
  academicYearToClassId,
  matchesStudentClassAndGroup,
} from '../../services/studyExtrasService';
import {
  AssignmentSubmission,
  AttendanceLog,
  StudyPlanItem,
  Subject,
  TeacherAssignment,
} from '../../types';

const DAYS_OF_WEEK = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export function StudyPlannerPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();

  const studentClassId = profile?.classId || academicYearToClassId(profile?.academicYear);
  const studentGroupId = profile?.groupId || 'science';

  const [tab, setTab] = useState<'planner' | 'attendance' | 'assignments'>('planner');
  const [loading, setLoading] = useState(true);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [plans, setPlans] = useState<StudyPlanItem[]>([]);
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>([]);
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);

  // Planner creation form
  const [planType, setPlanType] = useState<'weekly' | 'monthly' | 'routine'>('weekly');
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [scheduleDay, setScheduleDay] = useState('Saturday');
  const [timeSlot, setTimeSlot] = useState('19:00 - 20:30');
  const [targetDate, setTargetDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [savingPlan, setSavingPlan] = useState(false);

  // Attendance state
  const [minutesLogged, setMinutesLogged] = useState(30);
  const [checkInNote, setCheckInNote] = useState('');
  const [attendanceMsg, setAttendanceMsg] = useState<string | null>(null);
  const [checkingIn, setCheckingIn] = useState(false);

  // Assignment submission drafts
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const [submittingAsgnId, setSubmittingAsgnId] = useState<string | null>(null);
  const [asgnMsg, setAsgnMsg] = useState<string | null>(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const dbSubjs = await fetchSubjects(false).catch(() => []);
      const subMap = new Map<string, Subject>();
      [...SCHOOL_SUBJECTS_PACK, ...HSC_SUBJECTS_PACK].forEach((s) =>
        subMap.set(s.id, { ...s, createdAt: '', updatedAt: '' })
      );
      dbSubjs.forEach((s) => subMap.set(s.id, s));
      const allSubjs = Array.from(subMap.values());
      const relevant = allSubjs.filter((s) =>
        matchesStudentClassAndGroup(s, studentClassId, studentGroupId)
      );
      const list = relevant.length > 0 ? relevant : allSubjs;
      setSubjects(list);
      if (list.length > 0 && !subjectId) setSubjectId(list[0].id);

      const asgnAll = await fetchAssignments(false).catch(() => []);
      const myAsgns = asgnAll.filter(
        (a) =>
          a.classId === studentClassId &&
          (a.groupId === 'general' || a.groupId === studentGroupId || studentGroupId === 'general')
      );
      setAssignments(myAsgns);

      if (firebaseUser) {
        const [planList, attList, subList] = await Promise.all([
          fetchStudyPlans(firebaseUser.uid).catch(() => []),
          fetchAttendanceLogs(firebaseUser.uid).catch(() => []),
          fetchAssignmentSubmissions({ userId: firebaseUser.uid, isTeacherOrAdmin: false }).catch(
            () => []
          ),
        ]);
        setPlans(planList);
        setAttendanceLogs(attList);
        setSubmissions(subList);
        const initialDrafts: Record<string, string> = {};
        subList.forEach((s) => {
          initialDrafts[s.assignmentId] = s.answerText;
        });
        setAnswerDrafts((prev) => ({ ...initialDrafts, ...prev }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, [firebaseUser?.uid, studentClassId, studentGroupId]);

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !title.trim()) return;
    setSavingPlan(true);
    try {
      await createStudyPlanItem({
        userId: firebaseUser.uid,
        classId: studentClassId,
        planType,
        title: title.trim(),
        subjectId,
        scheduleDay,
        timeSlot: timeSlot.trim(),
        targetDate,
        isCompleted: false,
        updatedAt: '',
      });
      setTitle('');
      await loadAll();
    } catch (err) {
      console.error(err);
    } finally {
      setSavingPlan(false);
    }
  };

  const handleTogglePlan = async (item: StudyPlanItem) => {
    const nextDone = !item.isCompleted;
    setPlans((prev) =>
      prev.map((p) => (p.id === item.id ? { ...p, isCompleted: nextDone } : p))
    );
    try {
      await toggleStudyPlanComplete(item.id, nextDone);
    } catch {
      enqueueOfflineAction('study_plan_toggle', { planId: item.id, isCompleted: nextDone });
    }
  };

  const handleDeletePlan = async (id: string) => {
    setPlans((prev) => prev.filter((p) => p.id !== id));
    await deleteStudyPlanItem(id).catch(console.error);
  };

  const todayKey = new Date().toISOString().slice(0, 10);
  const checkedInToday = attendanceLogs.some((a) => a.dateKey === todayKey);

  const handleDailyCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setCheckingIn(true);
    setAttendanceMsg(null);
    try {
      const ok = await checkInDailyAttendance({
        userId: firebaseUser.uid,
        classId: studentClassId,
        minutesLogged,
        checkInNote: checkInNote.trim() || 'Daily study check-in',
      });
      if (ok) {
        setCheckInNote('');
        setAttendanceMsg(t('আজকের দৈনিক উপস্থিতি সংরক্ষিত হয়েছে!', 'Today’s attendance logged!'));
        await loadAll();
      } else {
        setAttendanceMsg(
          t('আজকের উপস্থিতি ইতোমধ্যেই সম্পন্ন হয়েছে।', 'You have already checked in today.')
        );
      }
    } catch {
      enqueueOfflineAction('attendance_checkin', {
        userId: firebaseUser.uid,
        classId: studentClassId,
        minutesLogged,
        checkInNote: checkInNote.trim() || 'Offline check-in',
      });
      setAttendanceMsg(
        t(
          'অফলাইন কিউতে উপস্থিতি সংরক্ষিত হয়েছে — অনলাইন হলে সিঙ্ক হবে।',
          'Check-in queued offline — will sync when online.'
        )
      );
    } finally {
      setCheckingIn(false);
    }
  };

  const handleSubmitAssignment = async (asgn: TeacherAssignment) => {
    if (!firebaseUser) return;
    const text = (answerDrafts[asgn.id] || '').trim();
    if (!text) return;
    setSubmittingAsgnId(asgn.id);
    setAsgnMsg(null);
    try {
      await submitAssignmentAnswer({
        assignmentId: asgn.id,
        userId: firebaseUser.uid,
        studentName: profile?.fullName || firebaseUser.email || 'Student',
        answerText: text,
      });
      setAsgnMsg(t('অ্যাসাইনমেন্ট উত্তর সফলভাবে জমা হয়েছে!', 'Assignment answer submitted!'));
      await loadAll();
    } catch (err) {
      console.error(err);
      setAsgnMsg(t('জমা দিতে সমস্যা হয়েছে।', 'Could not submit assignment.'));
    } finally {
      setSubmittingAsgnId(null);
    }
  };

  // Build last 30 days calendar strip
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const key = d.toISOString().slice(0, 10);
    return {
      key,
      dayNum: d.getDate(),
      present: attendanceLogs.some((a) => a.dateKey === key),
    };
  });

  return (
    <StudentLayout
      title={t('স্টাডি প্ল্যানার, উপস্থিতি ও অ্যাসাইনমেন্ট', 'Study Planner, Attendance & Assignments')}
      subtitle={t(
        'সাপ্তাহিক/মাসিক রুটিন, দৈনিক উপস্থিতি ট্র্যাকার এবং শিক্ষকদের দেওয়া অ্যাসাইনমেন্ট',
        'Weekly & monthly study routine, daily attendance log, and teacher assignments'
      )}
    >
      {!firebaseUser ? (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
          <CalendarDays className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" />
          <p className="text-sm">
            {t('রুটিন, উপস্থিতি ও অ্যাসাইনমেন্ট ব্যবহার করতে সাইন ইন করুন।', 'Sign in to manage your study planner, attendance, and assignments.')}
          </p>
          <Link to="/login" className="inline-flex px-4 py-2 rounded-lg bg-[#203A32] text-white text-xs font-semibold">
            {t('সাইন ইন', 'Sign In')}
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2 border-b border-[#202824]/10 dark:border-white/10 pb-3">
            <button
              type="button"
              onClick={() => setTab('planner')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold ${
                tab === 'planner'
                  ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(`স্টাডি রুটিন (${plans.length})`, `Study Routine (${plans.length})`)}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('attendance')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold ${
                tab === 'attendance'
                  ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10'
              }`}
            >
              <CalendarCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(`দৈনিক উপস্থিতি (${attendanceLogs.length})`, `Attendance (${attendanceLogs.length})`)}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('assignments')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold ${
                tab === 'assignments'
                  ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(`অ্যাসাইনমেন্ট (${assignments.length})`, `Assignments (${assignments.length})`)}</span>
            </button>
          </div>

          {loading ? (
            <div className="h-40 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
          ) : tab === 'planner' ? (
            <div className="space-y-6">
              <form
                onSubmit={handleCreatePlan}
                className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4"
              >
                <h2 className="font-display text-base font-bold">
                  {t('নতুন পড়াশোনার রুটিন বা লক্ষ্য যোগ করুন', 'Add Study Plan or Routine Slot')}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">{t('ধরন', 'Plan Type')}</label>
                    <select
                      value={planType}
                      onChange={(e) => setPlanType(e.target.value as 'weekly' | 'monthly' | 'routine')}
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    >
                      <option value="weekly">{t('সাপ্তাহিক লক্ষ্য', 'Weekly Target')}</option>
                      <option value="monthly">{t('মাসিক লক্ষ্য', 'Monthly Milestone')}</option>
                      <option value="routine">{t('দৈনিক রুটিন', 'Daily Routine')}</option>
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
                  <div>
                    <label className="block text-xs font-medium mb-1">{t('শিরোনাম', 'Task / Topic Title')}</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={t('যেমন: অধ্যায় ৩ ও বোর্ড MCQ অনুশীলন', 'e.g., Chapter 3 + 30 Board MCQs')}
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{t('বার', 'Day')}</label>
                    <select
                      value={scheduleDay}
                      onChange={(e) => setScheduleDay(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    >
                      {DAYS_OF_WEEK.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{t('সময়সূচি', 'Time Slot')}</label>
                    <input
                      type="text"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      placeholder="19:00 - 20:30"
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{t('লক্ষ্য তারিখ', 'Target Date')}</label>
                    <input
                      type="date"
                      value={targetDate}
                      onChange={(e) => setTargetDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={savingPlan}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{savingPlan ? t('সংরক্ষণ হচ্ছে...', 'Saving...') : t('রুটিনে যোগ করুন', 'Add to Planner')}</span>
                </button>
              </form>

              <div className="space-y-2.5">
                {plans.length === 0 ? (
                  <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                    {t('এখনো কোনো স্টাডি রুটিন যোগ করা হয়নি।', 'No study plan items added yet.')}
                  </div>
                ) : (
                  plans.map((p) => {
                    const sub = subjects.find((s) => s.id === p.subjectId);
                    return (
                      <div
                        key={p.id}
                        className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 flex items-center justify-between gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => void handleTogglePlan(p)}
                          className="flex items-start gap-3 text-left min-w-0 flex-1"
                        >
                          {p.isCompleted ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-5 h-5 text-[#202824]/35 dark:text-white/30 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0 space-y-0.5">
                            <p
                              className={`text-sm font-semibold ${
                                p.isCompleted ? 'line-through opacity-60' : ''
                              }`}
                            >
                              {p.title}
                            </p>
                            <p className="text-xs text-[#315B4D] dark:text-[#D8B878] font-mono">
                              {p.planType.toUpperCase()} ·{' '}
                              {sub ? (lang === 'bn' ? sub.nameBn : sub.nameEn) : p.subjectId} ·{' '}
                              {p.scheduleDay} ({p.timeSlot}) · {p.targetDate}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeletePlan(p.id)}
                          aria-label={t('মুছুন', 'Delete')}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-500/10 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : tab === 'attendance' ? (
            <div className="space-y-6">
              <form
                onSubmit={handleDailyCheckIn}
                className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-bold">
                      {t(`আজকের উপস্থিতি চেক-ইন (${todayKey})`, `Daily Study Check-In (${todayKey})`)}
                    </h2>
                    <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                      {t('প্রতিদিন পড়াশোনার সময় রেকর্ড করে আপনার উপস্থিতির রেকর্ড বজায় রাখুন।', 'Log your daily study minutes to maintain a consistent attendance calendar.')}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      checkedInToday
                        ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {checkedInToday ? t('আজ উপস্থিত', 'Checked In Today') : t('আজ বাকি আছে', 'Pending Today')}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">{t('অধ্যয়নের সময় (মিনিট)', 'Study Minutes')}</label>
                    <input
                      type="number"
                      min={5}
                      max={720}
                      value={minutesLogged}
                      onChange={(e) => setMinutesLogged(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1">{t('সংক্ষিপ্ত নোট', 'Study Note')}</label>
                    <input
                      type="text"
                      value={checkInNote}
                      onChange={(e) => setCheckInNote(e.target.value)}
                      placeholder={t('যেমন: গণিত অনুশীলনী ও ফ্ল্যাশকার্ড রিভিশন', 'e.g., Completed Physics Chapter 2 practice')}
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    />
                  </div>
                </div>

                {attendanceMsg && (
                  <p className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">{attendanceMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={checkingIn || checkedInToday}
                  className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
                >
                  {checkedInToday
                    ? t('আজকের চেক-ইন সম্পন্ন', 'Already Checked In')
                    : checkingIn
                    ? t('সংরক্ষণ হচ্ছে...', 'Checking In...')
                    : t('উপস্থিতি নিশ্চিত করুন', 'Confirm Daily Check-In')}
                </button>
              </form>

              <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
                <h3 className="font-display text-sm font-bold">
                  {t('গত ৩০ দিনের উপস্থিতি ক্যালেন্ডার', 'Last 30 Days Attendance Calendar')}
                </h3>
                <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
                  {last30Days.map((d) => (
                    <div
                      key={d.key}
                      title={d.key}
                      className={`p-2 rounded-lg border text-center font-mono text-xs tabular-nums ${
                        d.present
                          ? 'border-emerald-600/40 bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 font-bold'
                          : 'border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0] dark:bg-[#101714] opacity-65'
                      }`}
                    >
                      {d.dayNum}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="space-y-4">
              {asgnMsg && (
                <p className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">{asgnMsg}</p>
              )}
              {assignments.length === 0 ? (
                <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {t('আপনার শ্রেণি ও বিভাগের জন্য এখনো কোনো অ্যাসাইনমেন্ট প্রকাশিত হয়নি।', 'No assignments published for your class and group yet.')}
                </div>
              ) : (
                assignments.map((asgn) => {
                  const sub = submissions.find((s) => s.assignmentId === asgn.id);
                  const subj = subjects.find((s) => s.id === asgn.subjectId);
                  return (
                    <article
                      key={asgn.id}
                      className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#315B4D] dark:text-[#D8B878]">
                        <span>
                          {subj ? (lang === 'bn' ? subj.nameBn : subj.nameEn) : asgn.subjectId} ·{' '}
                          {t('শিক্ষক:', 'Teacher:')} {asgn.teacherName}
                        </span>
                        <span className="font-mono">
                          {t('শেষ তারিখ:', 'Due:')} {asgn.dueDate} · {asgn.maxScore} {t('নম্বর', 'pts')}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold">{asgn.title}</h3>
                      <p className="text-sm whitespace-pre-line text-[#202824]/80 dark:text-[#F2EFE9]/80">
                        {asgn.instructions}
                      </p>

                      {sub && sub.status === 'graded' ? (
                        <div className="p-3.5 rounded-lg border border-emerald-600/35 bg-emerald-600/10 space-y-1 text-xs">
                          <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                            {t(`মূল্যায়িত নম্বর: ${sub.score ?? 0} / ${asgn.maxScore}`, `Graded Score: ${sub.score ?? 0} / ${asgn.maxScore}`)}
                          </p>
                          {sub.teacherFeedback && (
                            <p>{t('শিক্ষকের মন্তব্য:', 'Feedback:')} {sub.teacherFeedback}</p>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2 pt-2">
                          <textarea
                            rows={3}
                            value={answerDrafts[asgn.id] || ''}
                            onChange={(e) =>
                              setAnswerDrafts((prev) => ({ ...prev, [asgn.id]: e.target.value }))
                            }
                            placeholder={t('আপনার উত্তর লিখুন...', 'Write your assignment answer...')}
                            className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                          />
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
                              {sub ? t('অবস্থা: জমাকৃত (সংশোধনযোগ্য)', 'Status: Submitted (Editable)') : t('অবস্থা: বাকি আছে', 'Status: Not submitted')}
                            </span>
                            <button
                              type="button"
                              disabled={submittingAsgnId === asgn.id || !(answerDrafts[asgn.id] || '').trim()}
                              onClick={() => void handleSubmitAssignment(asgn)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
                            >
                              <Send className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{sub ? t('উত্তর আপডেট করুন', 'Update Answer') : t('জমা দিন', 'Submit Answer')}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}
    </StudentLayout>
  );
}
