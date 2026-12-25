import React, { useState } from 'react';
import { GraduationCap, Loader2, Lock, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { classIdToAcademicYear, isJuniorClass } from '../services/studyExtrasService';
import { AcademicClassId, EducationBoard, HscGroupId } from '../types';

const SHORT_CLASSES: { id: AcademicClassId; bn: string; en: string }[] = [
  { id: 'class-6', bn: '৬ষ্ঠ', en: 'Class 6' },
  { id: 'class-7', bn: '৭ম', en: 'Class 7' },
  { id: 'class-8', bn: '৮ম', en: 'Class 8' },
  { id: 'class-9', bn: '৯ম', en: 'Class 9' },
  { id: 'class-10', bn: '১০ম', en: 'Class 10' },
  { id: 'hsc-1st', bn: 'ইন্টার ১ম বর্ষ', en: 'HSC 1st' },
  { id: 'hsc-2nd', bn: 'ইন্টার ২য় বর্ষ', en: 'HSC 2nd' },
];

const SHORT_GROUPS: { id: Exclude<HscGroupId, 'general'>; bn: string; en: string }[] = [
  { id: 'science', bn: 'বিজ্ঞান', en: 'Science' },
  { id: 'humanities', bn: 'মানবিক', en: 'Humanities' },
  { id: 'business-studies', bn: 'ব্যবসায়', en: 'Business' },
];

const BOARDS: EducationBoard[] = [
  'Dhaka', 'Rajshahi', 'Cumilla', 'Jashore', 'Chattogram',
  'Barishal', 'Sylhet', 'Dinajpur', 'Mymensingh', 'Madrasah', 'Technical',
];

export function MandatoryClassGate() {
  const { profile, firebaseUser, saveUserProfile, logout } = useAuth();
  const { t } = useLanguage();

  const [selectedClass, setSelectedClass] = useState<AcademicClassId | ''>('');
  const [selectedGroup, setSelectedGroup] = useState<Exclude<HscGroupId, 'general'> | ''>('');
  const [board, setBoard] = useState<EducationBoard>(profile?.educationBoard || 'Dhaka');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const needsGroup = Boolean(selectedClass && !isJuniorClass(selectedClass));

  const handleConfirm = async () => {
    setError(null);
    if (!selectedClass) {
      setError(t('আগে শ্রেণি নির্বাচন করুন।', 'Select your class first.'));
      return;
    }
    if (needsGroup && !selectedGroup) {
      setError(t('আগে বিভাগ নির্বাচন করুন।', 'Select your group first.'));
      return;
    }
    setSaving(true);
    try {
      const safeGroup: HscGroupId = isJuniorClass(selectedClass)
        ? 'general'
        : (selectedGroup || 'science');
      await saveUserProfile({
        classId: selectedClass,
        academicYear: classIdToAcademicYear(selectedClass),
        groupId: safeGroup,
        educationBoard: board,
        classLocked: true,
        selectedSubjectIds: [],
      });
    } catch (err) {
      console.error(err);
      setError(t('সংরক্ষণ হয়নি, আবার চেষ্টা করুন।', 'Could not save. Please retry.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-8 bg-[#F5F2EB] dark:bg-[#0C1411] text-[#1B2420] dark:text-[#F2EFE9]">
      <div className="w-full max-w-md rounded-2xl border border-[#1B3B31]/15 dark:border-[#D8B878]/25 bg-white dark:bg-[#131F1B] shadow-xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#1B3B31]/10 dark:bg-[#D8B878]/15 flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6 text-[#1B3B31] dark:text-[#D8B878]" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold leading-tight">
                {t('কোন শ্রেণিতে পড়ো?', 'Select Your Class')}
              </h1>
              <p className="text-xs text-[#1B2420]/65 dark:text-[#F2EFE9]/65 truncate max-w-[220px]">
                {profile?.fullName || firebaseUser?.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-red-700 dark:text-red-300 hover:bg-red-500/10"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('লগআউট', 'Exit')}</span>
          </button>
        </div>

        {/* Class Chips */}
        <div className="space-y-2">
          <p className="text-xs font-semibold">{t('শ্রেণি নির্বাচন করো *', 'Class *')}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SHORT_CLASSES.map((cls) => {
              const active = selectedClass === cls.id;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => {
                    setSelectedClass(cls.id);
                    if (isJuniorClass(cls.id)) setSelectedGroup('');
                    setError(null);
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all min-h-[42px] ${
                    active
                      ? 'bg-[#1B3B31] text-white border-[#1B3B31] dark:bg-[#D8B878] dark:text-[#0C1411] dark:border-[#D8B878]'
                      : 'bg-[#F5F2EB] dark:bg-[#0C1411] border-[#1B3B31]/12 dark:border-white/12 hover:border-[#1B3B31]/40'
                  }`}
                >
                  {t(cls.bn, cls.en)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Group Chips (9–12 only) */}
        {needsGroup && (
          <div className="space-y-2">
            <p className="text-xs font-semibold">{t('বিভাগ নির্বাচন করো *', 'Group *')}</p>
            <div className="grid grid-cols-3 gap-2">
              {SHORT_GROUPS.map((g) => {
                const active = selectedGroup === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setSelectedGroup(g.id);
                      setError(null);
                    }}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold border transition-all min-h-[42px] ${
                      active
                        ? 'bg-[#1B3B31] text-white border-[#1B3B31] dark:bg-[#D8B878] dark:text-[#0C1411] dark:border-[#D8B878]'
                        : 'bg-[#F5F2EB] dark:bg-[#0C1411] border-[#1B3B31]/12 dark:border-white/12 hover:border-[#1B3B31]/40'
                    }`}
                  >
                    {t(g.bn, g.en)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Board */}
        <div className="space-y-1.5">
          <label htmlFor="gate-board" className="block text-xs font-semibold">
            {t('বোর্ড', 'Board')}
          </label>
          <select
            id="gate-board"
            value={board}
            onChange={(e) => setBoard(e.target.value as EducationBoard)}
            className="w-full px-3 py-2.5 rounded-xl border border-[#1B3B31]/15 dark:border-white/15 bg-[#F5F2EB] dark:bg-[#0C1411] text-sm min-h-[42px]"
          >
            {BOARDS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>

        {/* One-time lock warning */}
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 flex items-start gap-2 text-xs text-[#1B2420]/85 dark:text-[#F2EFE9]/85">
          <Lock className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {t(
              'একবার ঠিক করলে পরে নিজে বদলানো যাবে না। বদলাতে অ্যাডমিনের অনুমোদন লাগবে।',
              'Once set, your class is locked. Changing later needs admin approval.'
            )}
          </span>
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-300">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={saving || !selectedClass || (needsGroup && !selectedGroup)}
          onClick={() => void handleConfirm()}
          className="w-full py-3 rounded-xl bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411] font-semibold text-sm min-h-[46px] flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>{t('নিশ্চিত করুন ও প্রবেশ করুন', 'Confirm & Continue')}</span>
        </button>
      </div>
    </div>
  );
}
