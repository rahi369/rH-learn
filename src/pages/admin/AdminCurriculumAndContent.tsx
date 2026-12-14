import React, { useEffect, useState } from 'react';
import { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { Plus, Trash2, Upload } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ALL_CLASS_OPTIONS } from '../../data/schoolCurriculumPack';
import {
  bulkImportBoardQuestions,
  bulkImportCqQuestions,
  bulkImportMcqQuestions,
  BulkMcqInputItem,
  deleteBoardQuestion,
  deleteChapterDoc,
  deleteCqQuestion,
  deleteMcqQuestion,
  deleteSubjectDoc,
  deleteTopicDoc,
  fetchBoardQuestionsPage,
  fetchChapters,
  fetchClasses,
  fetchCqQuestionsPage,
  fetchGroups,
  fetchMcqQuestionsPage,
  fetchSubjects,
  fetchTopics,
  upsertBoardQuestion,
  upsertChapter,
  upsertClass,
  upsertCqQuestion,
  upsertGroup,
  upsertMcqQuestion,
  upsertSubject,
  upsertTopic,
} from '../../services/firestoreService';
import {
  AcademicClass,
  AcademicGroup,
  AcademicLevelId,
  BoardQuestion,
  Chapter,
  CqQuestion,
  DifficultyLevel,
  EducationBoard,
  HscGroupId,
  McqQuestion,
  QuestionSourceBucket,
  QuestionTypeTag,
  Subject,
  Topic,
  VerificationStatus,
} from '../../types';

interface ActorInfo {
  uid: string;
  email: string;
  canEditContent: boolean;
}

export function AdminClassesSection({ actor }: { actor: ActorInfo }) {
  const { t } = useLanguage();
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [id, setId] = useState('');
  const [levelId, setLevelId] = useState<AcademicLevelId>('higher-secondary');
  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [order, setOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = () => void fetchClasses(true).then(setClasses).catch(console.error);
  useEffect(load, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.canEditContent) return;
    if (!nameBn.trim() || !nameEn.trim()) {
      setFeedback(t('বাংলা ও ইংরেজি নাম আবশ্যক।', 'Both Bengali and English names are required.'));
      return;
    }
    const isNew = !id;
    await upsertClass({ id, levelId, nameBn, nameEn, order, isActive }, isNew, actor);
    setId('');
    setNameBn('');
    setNameEn('');
    setFeedback(t('শ্রেণি সংরক্ষিত হয়েছে।', 'Class saved.'));
    load();
  };

  return (
    <div className="space-y-6">
      {actor.canEditContent && (
        <form onSubmit={handleSave} className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4">
          <h2 className="font-display text-base font-semibold">
            {id ? t('শ্রেণি সম্পাদনা', 'Edit Class') : t('নতুন শ্রেণি যোগ করুন (৬ষ্ঠ–১২শ)', 'Add Class (Class 6–12 Scalable)')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={levelId}
              onChange={(e) => setLevelId(e.target.value as AcademicLevelId)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              <option value="higher-secondary">Higher Secondary (HSC)</option>
              <option value="secondary">Secondary (Class 9–10)</option>
              <option value="junior-secondary">Junior (Class 6–8)</option>
            </select>
            <input
              type="text"
              placeholder={t('নাম (বাংলা)', 'Name (Bengali)')}
              value={nameBn}
              onChange={(e) => setNameBn(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <input
              type="text"
              placeholder="Name (English)"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <input
              type="number"
              min={1}
              max={50}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
            />
          </div>
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
              <span>{t('সক্রিয়', 'Active')}</span>
            </label>
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold">
              {t('সংরক্ষণ করুন', 'Save Class')}
            </button>
          </div>
          {feedback && <p className="text-xs text-[#203A32] dark:text-[#D8B878]">{feedback}</p>}
        </form>
      )}

      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
        {classes.map((c) => (
          <div key={c.id} className="p-4 flex items-center justify-between gap-4 text-sm">
            <div>
              <p className="font-semibold">{c.nameBn} / {c.nameEn}</p>
              <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
                {c.levelId} · Order {c.order} · {c.isActive ? 'Active' : 'Inactive'}
              </p>
            </div>
            {actor.canEditContent && (
              <button
                type="button"
                onClick={() => {
                  setId(c.id);
                  setLevelId(c.levelId);
                  setNameBn(c.nameBn);
                  setNameEn(c.nameEn);
                  setOrder(c.order);
                  setIsActive(c.isActive);
                }}
                className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
              >
                {t('সম্পাদনা', 'Edit')}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminGroupsSection({ actor }: { actor: ActorInfo }) {
  const { t } = useLanguage();
  const [groups, setGroups] = useState<AcademicGroup[]>([]);
  const [groupId, setGroupId] = useState<HscGroupId>('science');
  const [nameBn, setNameBn] = useState('বিজ্ঞান বিভাগ');
  const [nameEn, setNameEn] = useState('Science');
  const [descBn, setDescBn] = useState('');
  const [descEn, setDescEn] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = () => void fetchGroups(true).then(setGroups).catch(console.error);
  useEffect(load, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.canEditContent) return;
    const exists = groups.some((g) => g.id === groupId);
    await upsertGroup(
      {
        id: groupId,
        classIds: ['hsc-1st', 'hsc-2nd'],
        nameBn,
        nameEn,
        descriptionBn: descBn,
        descriptionEn: descEn,
        isActive: true,
      },
      !exists,
      actor
    );
    setFeedback(t('বিভাগ সংরক্ষিত হয়েছে।', 'Group updated.'));
    load();
  };

  return (
    <div className="space-y-6">
      {actor.canEditContent && (
        <form onSubmit={handleSave} className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold">{t('বিভাগ ব্যবস্থাপনা', 'Manage HSC Groups')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value as HscGroupId)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              <option value="general">General (Class 6–8)</option>
              <option value="science">Science</option>
              <option value="humanities">Humanities</option>
              <option value="business-studies">Business Studies</option>
            </select>
            <input
              type="text"
              value={nameBn}
              onChange={(e) => setNameBn(e.target.value)}
              placeholder={t('নাম (বাংলা)', 'Name (Bn)')}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <input
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder="Name (En)"
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={descBn}
              onChange={(e) => setDescBn(e.target.value)}
              placeholder={t('বিবরণ (বাংলা)', 'Description (Bn)')}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <input
              type="text"
              value={descEn}
              onChange={(e) => setDescEn(e.target.value)}
              placeholder="Description (En)"
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold">
            {t('বিভাগ সংরক্ষণ', 'Save Group')}
          </button>
          {feedback && <p className="text-xs text-[#203A32] dark:text-[#D8B878]">{feedback}</p>}
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {groups.map((g) => (
          <div key={g.id} className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-1">
            <p className="font-semibold">{g.nameBn}</p>
            <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{g.nameEn} ({g.id})</p>
            <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">{g.descriptionBn}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSubjectsSection({ actor }: { actor: ActorInfo }) {
  const { t } = useLanguage();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [editId, setEditId] = useState('');
  const [classId, setClassId] = useState('');
  const [code, setCode] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [groupIds, setGroupIds] = useState<HscGroupId[]>(['science']);
  const [paper, setPaper] = useState<'Single' | '1st Paper' | '2nd Paper'>('Single');
  const [isCompulsory, setIsCompulsory] = useState(false);
  const [isOptional, setIsOptional] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = async () => {
    const [subjs, cls] = await Promise.all([fetchSubjects(true), fetchClasses(true)]);
    setSubjects(subjs);
    setClasses(cls);
    if (!classId && cls.length > 0) setClassId(cls[0].id);
  };
  useEffect(() => {
    void load();
  }, []);

  const toggleGroup = (g: HscGroupId) => {
    setGroupIds((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.canEditContent) return;
    if (!classId || !code.trim() || !nameBn.trim() || !nameEn.trim() || groupIds.length === 0) {
      setFeedback(t('সকল প্রয়োজনীয় তথ্য দিন।', 'Fill class, code, names, and at least one group.'));
      return;
    }
    await upsertSubject(
      {
        id: editId,
        classId,
        groupIds,
        code: code.trim(),
        nameBn: nameBn.trim(),
        nameEn: nameEn.trim(),
        isCompulsory,
        isOptional,
        paper,
        chapterCount: 0,
        isPublished,
      },
      !editId,
      actor
    );
    setEditId('');
    setCode('');
    setNameBn('');
    setNameEn('');
    setPaper('Single');
    setFeedback(t('বিষয় সংরক্ষিত হয়েছে।', 'Subject saved.'));
    void load();
  };

  return (
    <div className="space-y-6">
      {actor.canEditContent && (
        <form onSubmit={handleSave} className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4">
          <h2 className="font-display text-base font-semibold">
            {editId ? t('বিষয় সম্পাদনা', 'Edit Subject') : t('নতুন বিষয় যোগ করুন', 'Add Subject')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              {classes.length > 0
                ? classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.nameEn}</option>
                  ))
                : ALL_CLASS_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>{c.nameEn}</option>
                  ))}
            </select>
            <input
              type="text"
              placeholder={t('বিষয় কোড (যেমন 174)', 'Code (e.g., 174)')}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <input
              type="text"
              placeholder={t('নাম (বাংলা)', 'Name (Bn)')}
              value={nameBn}
              onChange={(e) => setNameBn(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <input
              type="text"
              placeholder="Name (English)"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <select
              aria-label={t('পত্র', 'Paper')}
              value={paper}
              onChange={(e) => setPaper(e.target.value as 'Single' | '1st Paper' | '2nd Paper')}
              className="px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-medium"
            >
              <option value="Single">Single Paper</option>
              <option value="1st Paper">1st Paper</option>
              <option value="2nd Paper">2nd Paper</option>
            </select>
            {(['general', 'science', 'humanities', 'business-studies'] as HscGroupId[]).map((g) => (
              <label key={g} className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={groupIds.includes(g)} onChange={() => toggleGroup(g)} />
                <span>{g}</span>
              </label>
            ))}
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={isCompulsory} onChange={(e) => setIsCompulsory(e.target.checked)} />
              <span>{t('আবশ্যিক', 'Compulsory')}</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={isOptional} onChange={(e) => setIsOptional(e.target.checked)} />
              <span>{t('ঐচ্ছিক', 'Optional')}</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
              <span>{t('প্রকাশিত', 'Published')}</span>
            </label>
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold">
            {t('বিষয় সংরক্ষণ করুন', 'Save Subject')}
          </button>
          {feedback && <p className="text-xs text-[#203A32] dark:text-[#D8B878]">{feedback}</p>}
        </form>
      )}

      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
        {subjects.map((s) => (
          <div key={s.id} className="p-4 flex flex-wrap items-center justify-between gap-4 text-sm">
            <div>
              <p className="font-semibold">{s.nameBn} ({s.code})</p>
              <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                {s.nameEn} · {s.groupIds.join(', ')} · {s.isPublished ? 'Published' : 'Draft'}
              </p>
            </div>
            {actor.canEditContent && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditId(s.id);
                    setClassId(s.classId);
                    setCode(s.code);
                    setNameBn(s.nameBn);
                    setNameEn(s.nameEn);
                    setGroupIds(s.groupIds);
                    setPaper((s.paper as 'Single' | '1st Paper' | '2nd Paper') || 'Single');
                    setIsCompulsory(s.isCompulsory);
                    setIsOptional(s.isOptional);
                    setIsPublished(s.isPublished);
                  }}
                  className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                >
                  {t('সম্পাদনা', 'Edit')}
                </button>
                {confirmDeleteId === s.id ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteSubjectDoc(s.id, actor);
                      setConfirmDeleteId(null);
                      void load();
                    }}
                    className="text-xs font-semibold text-red-700 dark:text-red-400"
                  >
                    {t('নিশ্চিত মুছুন', 'Confirm Delete')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(s.id)}
                    className="text-xs text-red-700 dark:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminChaptersAndTopicsSection({ actor, mode }: { actor: ActorInfo; mode: 'chapters' | 'topics' }) {
  const { t } = useLanguage();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subjectId, setSubjectId] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [editId, setEditId] = useState('');
  const [unitLabel, setUnitLabel] = useState('');
  const [order, setOrder] = useState(1);
  const [titleBn, setTitleBn] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = async () => {
    const [subjs, chs, tps] = await Promise.all([
      fetchSubjects(true),
      fetchChapters(undefined, true),
      fetchTopics(undefined, true),
    ]);
    setSubjects(subjs);
    setChapters(chs);
    setTopics(tps);
    if (!subjectId && subjs.length > 0) setSubjectId(subjs[0].id);
    if (!chapterId && chs.length > 0) setChapterId(chs[0].id);
  };
  useEffect(() => {
    void load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.canEditContent) return;
    if (mode === 'chapters') {
      if (!subjectId || !titleBn.trim() || !titleEn.trim()) return;
      await upsertChapter({ id: editId, subjectId, order, titleBn, titleEn, isPublished }, !editId, actor);
      setFeedback(t('অধ্যায় সংরক্ষিত হয়েছে।', 'Chapter saved.'));
    } else {
      const ch = chapters.find((c) => c.id === chapterId);
      if (!ch || !titleBn.trim() || !titleEn.trim()) return;
      await upsertTopic(
        {
          id: editId,
          subjectId: ch.subjectId,
          chapterId,
          unitLabel: unitLabel.trim() || undefined,
          order,
          titleBn,
          titleEn,
          isPublished,
        },
        !editId,
        actor
      );
      setFeedback(t('ইউনিট/টপিক সংরক্ষিত হয়েছে।', 'Unit / Topic saved.'));
    }
    setEditId('');
    setUnitLabel('');
    setTitleBn('');
    setTitleEn('');
    void load();
  };

  return (
    <div className="space-y-6">
      {actor.canEditContent && (
        <form onSubmit={handleSave} className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
          <h2 className="font-display text-base font-semibold">
            {mode === 'chapters' ? t('অধ্যায় যোগ / সম্পাদনা', 'Add / Edit Chapter') : t('ইউনিট ও টপিক যোগ / সম্পাদনা', 'Add / Edit Unit or Topic')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {mode === 'chapters' ? (
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.nameBn}</option>
                ))}
              </select>
            ) : (
              <>
                <select
                  value={chapterId}
                  onChange={(e) => setChapterId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                >
                  {chapters.map((c) => (
                    <option key={c.id} value={c.id}>{c.titleBn}</option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder={t('ইউনিট (যেমন Unit 1)', 'Unit label (e.g. Unit 1)')}
                  value={unitLabel}
                  onChange={(e) => setUnitLabel(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                />
              </>
            )}
            <input
              type="number"
              min={1}
              max={100}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
            />
            <input
              type="text"
              placeholder={t('শিরোনাম (বাংলা)', 'Title (Bn)')}
              value={titleBn}
              onChange={(e) => setTitleBn(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <input
              type="text"
              placeholder="Title (En)"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
          </div>
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
              <span>{t('প্রকাশিত', 'Published')}</span>
            </label>
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold">
              {t('সংরক্ষণ করুন', 'Save')}
            </button>
          </div>
          {feedback && <p className="text-xs text-[#203A32] dark:text-[#D8B878]">{feedback}</p>}
        </form>
      )}

      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
        {mode === 'chapters'
          ? chapters.map((ch) => (
              <div key={ch.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-semibold">{ch.order}. {ch.titleBn}</p>
                  <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">{ch.subjectId} · {ch.titleEn}</p>
                </div>
                {actor.canEditContent && (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditId(ch.id);
                        setSubjectId(ch.subjectId);
                        setOrder(ch.order);
                        setTitleBn(ch.titleBn);
                        setTitleEn(ch.titleEn);
                        setIsPublished(ch.isPublished);
                      }}
                      className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      {t('সম্পাদনা', 'Edit')}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteChapterDoc(ch.id, actor);
                        void load();
                      }}
                      className="text-red-700 dark:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))
          : topics.map((tp) => (
              <div key={tp.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-semibold">
                    {tp.unitLabel ? `${tp.unitLabel}: ` : `${tp.order}. `}
                    {tp.titleBn}
                  </p>
                  <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">{tp.chapterId} · {tp.titleEn}</p>
                </div>
                {actor.canEditContent && (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditId(tp.id);
                        setChapterId(tp.chapterId);
                        setUnitLabel(tp.unitLabel || '');
                        setOrder(tp.order);
                        setTitleBn(tp.titleBn);
                        setTitleEn(tp.titleEn);
                        setIsPublished(tp.isPublished !== false);
                      }}
                      className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      {t('সম্পাদনা', 'Edit')}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteTopicDoc(tp.id, actor);
                        void load();
                      }}
                      className="text-red-700 dark:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
      </div>
    </div>
  );
}

export function AdminMcqSection({ actor }: { actor: ActorInfo }) {
  const { t } = useLanguage();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [questions, setQuestions] = useState<McqQuestion[]>([]);
  const [cursor, setCursor] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingPage, setLoadingPage] = useState(false);

  const [filterSubjectId, setFilterSubjectId] = useState('');
  const [filterChapterId, setFilterChapterId] = useState('');

  const [editId, setEditId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [opt0, setOpt0] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctIndex, setCorrectIndex] = useState<0 | 1 | 2 | 3>(0);
  const [explanation, setExplanation] = useState('');
  const [formulaHint, setFormulaHint] = useState('');
  const [questionTypeTag, setQuestionTypeTag] = useState<QuestionTypeTag>('conceptual');
  const [sourceCategory, setSourceCategory] = useState<QuestionSourceBucket>('practice');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');
  const [source, setSource] = useState('NCTB Textbook / Verified Practice');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('verified');
  const [isPublished, setIsPublished] = useState(true);
  const [csvText, setCsvText] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadMeta = async () => {
    const [subjs, chs] = await Promise.all([
      fetchSubjects(true),
      fetchChapters(undefined, true),
    ]);
    setSubjects(subjs);
    setChapters(chs);
    if (!subjectId && subjs.length > 0) setSubjectId(subjs[0].id);
    if (!chapterId && chs.length > 0) setChapterId(chs[0].id);
  };

  const loadPage = async (reset: boolean, subjFilter = filterSubjectId, chapFilter = filterChapterId) => {
    setLoadingPage(true);
    try {
      const page = await fetchMcqQuestionsPage({
        subjectId: subjFilter || undefined,
        chapterId: chapFilter || undefined,
        pageSize: 30,
        cursor: reset ? null : cursor,
        includeDrafts: true,
      });
      setQuestions((prev) => (reset ? page.items : [...prev, ...page.items]));
      setCursor(page.lastDoc);
      setHasMore(page.hasMore);
    } finally {
      setLoadingPage(false);
    }
  };

  useEffect(() => {
    void loadMeta();
    void loadPage(true, '', '');
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.canEditContent) return;
    if (!questionText.trim() || !opt0.trim() || !opt1.trim() || !opt2.trim() || !opt3.trim() || !subjectId || !chapterId) {
      setFeedback(t('প্রশ্ন, চারটি বিকল্প, বিষয় ও অধ্যায় আবশ্যক।', 'Question, 4 options, subject, and chapter are required.'));
      return;
    }

    if (!editId) {
      try {
        const dupResp = await fetch('/api/admin/check-duplicates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            candidates: [questionText.trim()],
            existingStems: questions.slice(0, 500).map((q) => ({ id: q.id, text: q.questionText })),
          }),
        });
        if (dupResp.ok) {
          const dupData = (await dupResp.json()) as {
            duplicates?: Array<{ index: number; matchedId: string; similarity: number; reason: string }>;
          };
          if (dupData.duplicates && dupData.duplicates.length > 0) {
            const first = dupData.duplicates[0];
            setFeedback(
              t(
                `ডুপ্লিকেট প্রশ্ন শনাক্ত হয়েছে (${Math.round(first.similarity * 100)}% মিল · ID: ${first.matchedId})। সংরক্ষণ বাতিল করা হয়েছে।`,
                `Duplicate MCQ detected (${Math.round(first.similarity * 100)}% match · ID: ${first.matchedId}). Save skipped.`
              )
            );
            return;
          }
        }
      } catch {
        // Proceed if offline
      }
    }

    await upsertMcqQuestion(
      {
        id: editId,
        questionText: questionText.trim(),
        options: [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()],
        correctIndex,
        explanation: explanation.trim(),
        formulaHint: formulaHint.trim() || undefined,
        questionTypeTag,
        sourceCategory,
        subjectId,
        chapterId,
        topicId: '',
        difficulty,
        source: source.trim() || 'RH Learn',
        verificationStatus,
        isPublished,
      },
      !editId,
      actor
    );
    setEditId('');
    setQuestionText('');
    setOpt0('');
    setOpt1('');
    setOpt2('');
    setOpt3('');
    setExplanation('');
    setFormulaHint('');
    setFeedback(t('MCQ সংরক্ষিত হয়েছে।', 'MCQ saved.'));
    void loadPage(true);
  };

  const handleCsvImport = async () => {
    if (!actor.canEditContent || !subjectId || !chapterId || !csvText.trim()) return;
    const raw = csvText.trim();
    const items: BulkMcqInputItem[] = [];

    if (raw.startsWith('[')) {
      try {
        const parsed = JSON.parse(raw) as Array<{
          questionText?: string;
          options?: string[];
          correctIndex?: number;
          explanation?: string;
          source?: string;
          difficulty?: 'easy' | 'medium' | 'hard';
        }>;
        for (const row of parsed.slice(0, 300)) {
          if (
            row.questionText &&
            Array.isArray(row.options) &&
            row.options.length === 4 &&
            typeof row.correctIndex === 'number' &&
            [0, 1, 2, 3].includes(row.correctIndex)
          ) {
            items.push({
              questionText: row.questionText,
              options: [row.options[0], row.options[1], row.options[2], row.options[3]],
              correctIndex: row.correctIndex as 0 | 1 | 2 | 3,
              explanation: row.explanation || '',
              subjectId,
              chapterId,
              difficulty: row.difficulty || 'medium',
              source: row.source || 'JSON Bulk Import',
            });
          }
        }
      } catch {
        setFeedback(t('সঠিক JSON ফরম্যাট নয়।', 'Invalid JSON format.'));
        return;
      }
    } else {
      const lines = raw.split('\n').slice(0, 300);
      for (const line of lines) {
        const cols = line.split('|').map((c) => c.trim());
        if (cols.length < 6) continue;
        const [qText, a, b, c, d, corrStr, exp = '', src = 'Pipe Bulk Import'] = cols;
        const corrIdx = Number(corrStr);
        if (!qText || ![0, 1, 2, 3].includes(corrIdx)) continue;
        items.push({
          questionText: qText,
          options: [a, b, c, d],
          correctIndex: corrIdx as 0 | 1 | 2 | 3,
          explanation: exp,
          subjectId,
          chapterId,
          difficulty: 'medium',
          source: src,
        });
      }
    }

    if (items.length === 0) {
      setFeedback(t('ইম্পোর্টযোগ্য কোনো সঠিক প্রশ্ন পাওয়া যায়নি।', 'No valid MCQ rows found to import.'));
      return;
    }

    let filteredItems = items;
    let skippedDupCount = 0;
    try {
      const dupResp = await fetch('/api/admin/check-duplicates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidates: items.map((i) => i.questionText),
          existingStems: questions.slice(0, 500).map((q) => ({ id: q.id, text: q.questionText })),
        }),
      });
      if (dupResp.ok) {
        const dupData = (await dupResp.json()) as {
          duplicates?: Array<{ index: number }>;
        };
        const dupIdx = new Set((dupData.duplicates || []).map((d) => d.index));
        skippedDupCount = dupIdx.size;
        filteredItems = items.filter((_, idx) => !dupIdx.has(idx));
      }
    } catch {
      // Proceed if offline
    }

    if (filteredItems.length === 0) {
      setFeedback(
        t(
          `সব ${skippedDupCount}টি প্রশ্নই ডুপ্লিকেট হিসেবে বাদ দেওয়া হয়েছে।`,
          `All ${skippedDupCount} questions matched existing MCQs and were skipped.`
        )
      );
      return;
    }

    const imported = await bulkImportMcqQuestions(filteredItems, actor);
    setCsvText('');
    setFeedback(
      skippedDupCount > 0
        ? t(
            `${imported}টি নতুন MCQ ইম্পোর্ট হয়েছে (${skippedDupCount}টি ডুপ্লিকেট বাদ দেওয়া হয়েছে)।`,
            `Imported ${imported} unique MCQs (${skippedDupCount} duplicates skipped).`
          )
        : t(`${imported}টি MCQ প্রশ্ন সফলভাবে প্রকাশিত হয়েছে।`, `Successfully bulk imported ${imported} MCQ questions.`)
    );
    void loadPage(true);
  };

  return (
    <div className="space-y-6">
      {actor.canEditContent && (
        <>
          <form onSubmit={handleSave} className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4">
            <h2 className="font-display text-base font-semibold">
              {editId ? t('MCQ সম্পাদনা', 'Edit MCQ') : t('নতুন MCQ প্রশ্ন যোগ করুন', 'Add MCQ Question')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.nameBn}</option>
                ))}
              </select>
              <select
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              >
                {chapters
                  .filter((c) => !subjectId || c.subjectId === subjectId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>{c.titleBn}</option>
                  ))}
              </select>
            </div>
            <textarea
              rows={2}
              placeholder={t('প্রশ্নের মূল টেক্সট লিখুন...', 'Question text...')}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" placeholder="Option A (0)" value={opt0} onChange={(e) => setOpt0(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
              <input type="text" placeholder="Option B (1)" value={opt1} onChange={(e) => setOpt1(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
              <input type="text" placeholder="Option C (2)" value={opt2} onChange={(e) => setOpt2(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
              <input type="text" placeholder="Option D (3)" value={opt3} onChange={(e) => setOpt3(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <select value={correctIndex} onChange={(e) => setCorrectIndex(Number(e.target.value) as 0 | 1 | 2 | 3)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
                <option value={0}>Correct: A (0)</option>
                <option value={1}>Correct: B (1)</option>
                <option value={2}>Correct: C (2)</option>
                <option value={3}>Correct: D (3)</option>
              </select>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              <select value={questionTypeTag} onChange={(e) => setQuestionTypeTag(e.target.value as QuestionTypeTag)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
                <option value="conceptual">Conceptual</option>
                <option value="application">Application</option>
                <option value="analytical">Analytical</option>
                <option value="board_standard">Board Standard</option>
                <option value="exam_oriented">Exam Oriented</option>
              </select>
              <select value={sourceCategory} onChange={(e) => setSourceCategory(e.target.value as QuestionSourceBucket)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
                <option value="practice">Practice Bank</option>
                <option value="board">Verified Board</option>
                <option value="textbook">Textbook</option>
                <option value="college">School/College Test</option>
              </select>
              <select value={verificationStatus} onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
                <option value="verified">Verified</option>
                <option value="pending">Pending</option>
                <option value="draft">Draft</option>
              </select>
              <input type="text" placeholder="Source" value={source} onChange={(e) => setSource(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" placeholder={t('ব্যাখ্যা', 'Explanation')} value={explanation} onChange={(e) => setExplanation(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
              <input type="text" placeholder={t('সূত্র / হিন্ট (ঐচ্ছিক)', 'Formula / Hint (optional)')} value={formulaHint} onChange={(e) => setFormulaHint(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
            </div>
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs">
                <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
                <span>{t('প্রকাশিত (Published)', 'Published')}</span>
              </label>
              <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold">
                <Plus className="w-3.5 h-3.5" />
                <span>{t('সংরক্ষণ করুন', 'Save MCQ')}</span>
              </button>
            </div>
            {feedback && <p className="text-xs text-[#203A32] dark:text-[#D8B878]">{feedback}</p>}
          </form>

          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold">
              {t('বাল্ক MCQ ইম্পোর্ট (JSON Array অথবা Pipe-Separated: Question|A|B|C|D|0-3|Explanation|Source)', 'Bulk MCQ Import (JSON Array or Pipe-Separated: Question|A|B|C|D|0-3|Explanation|Source)')}
            </h3>
            <textarea
              rows={4}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder='পানির রাসায়নিক সংকেত কী?|H2O|CO2|O2|NaCl|0|পানি হাইড্রোজেন ও অক্সিজেন দ্বারা গঠিত|NCTB'
              className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-mono"
            />
            <button
              type="button"
              onClick={handleCsvImport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t('বাল্ক ইম্পোর্ট করুন', 'Bulk Import Questions')}</span>
            </button>
          </div>
        </>
      )}

      {/* Browser Filter + Cursor Paginated List */}
      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] overflow-hidden">
        <div className="p-4 border-b border-[#202824]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold">
            {t(`Firestore MCQ তালিকা (${questions.length}টি লোড হয়েছে)`, `Firestore MCQs (${questions.length} loaded)`)}
          </span>
          <div className="flex flex-wrap gap-2">
            <select
              value={filterSubjectId}
              onChange={(e) => {
                const nextSub = e.target.value;
                setFilterSubjectId(nextSub);
                setFilterChapterId('');
                void loadPage(true, nextSub, '');
              }}
              className="px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
            >
              <option value="">{t('সকল বিষয়', 'All Subjects')}</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.nameBn}</option>
              ))}
            </select>
            <select
              value={filterChapterId}
              onChange={(e) => {
                const nextCh = e.target.value;
                setFilterChapterId(nextCh);
                void loadPage(true, filterSubjectId, nextCh);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
            >
              <option value="">{t('সকল অধ্যায়', 'All Chapters')}</option>
              {chapters
                .filter((c) => !filterSubjectId || c.subjectId === filterSubjectId)
                .map((c) => (
                  <option key={c.id} value={c.id}>{c.titleBn}</option>
                ))}
            </select>
          </div>
        </div>

        <div className="divide-y divide-[#202824]/10 dark:divide-white/10">
          {questions.map((q) => (
            <div key={q.id} className="p-4 flex items-start justify-between gap-4 text-sm">
              <div className="space-y-1">
                <p className="font-medium">{q.questionText}</p>
                <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
                  {q.subjectId} · {q.difficulty} · {q.questionTypeTag || 'conceptual'} · {q.verificationStatus} · {q.isPublished ? 'Published' : 'Draft'}
                </p>
              </div>
              {actor.canEditContent && (
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditId(q.id);
                      setSubjectId(q.subjectId);
                      setChapterId(q.chapterId);
                      setQuestionText(q.questionText);
                      setOpt0(q.options[0]);
                      setOpt1(q.options[1]);
                      setOpt2(q.options[2]);
                      setOpt3(q.options[3]);
                      setCorrectIndex(q.correctIndex);
                      setExplanation(q.explanation);
                      setFormulaHint(q.formulaHint || '');
                      setQuestionTypeTag(q.questionTypeTag || 'conceptual');
                      setSourceCategory(q.sourceCategory || 'practice');
                      setDifficulty(q.difficulty);
                      setSource(q.source);
                      setVerificationStatus(q.verificationStatus);
                      setIsPublished(q.isPublished);
                    }}
                    className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                  >
                    {t('সম্পাদনা', 'Edit')}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteMcqQuestion(q.id, actor);
                      void loadPage(true);
                    }}
                    className="text-red-700 dark:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {hasMore && (
          <div className="p-4 border-t border-[#202824]/10 dark:border-white/10 text-center">
            <button
              type="button"
              disabled={loadingPage}
              onClick={() => void loadPage(false)}
              className="px-4 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold disabled:opacity-50"
            >
              {loadingPage ? t('লোড হচ্ছে...', 'Loading...') : t('আরও প্রশ্ন লোড করুন', 'Load Next Page')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminCqAndBoardSection({ actor, mode }: { actor: ActorInfo; mode: 'cq' | 'board' }) {
  const { t } = useLanguage();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [cqs, setCqs] = useState<CqQuestion[]>([]);
  const [bqs, setBqs] = useState<BoardQuestion[]>([]);
  const [cqCursor, setCqCursor] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [bqCursor, setBqCursor] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingPage, setLoadingPage] = useState(false);

  const [filterSubjectId, setFilterSubjectId] = useState('');
  const [editId, setEditId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [stem, setStem] = useState('');
  const [partKa, setPartKa] = useState('');
  const [partKha, setPartKha] = useState('');
  const [partGa, setPartGa] = useState('');
  const [partGha, setPartGha] = useState('');
  const [modelGa, setModelGa] = useState('');
  const [guideline, setGuideline] = useState('');
  const [writingGuidelines, setWritingGuidelines] = useState('');

  const [board, setBoard] = useState<EducationBoard>('Dhaka');
  const [year, setYear] = useState(2024);
  const [groupId, setGroupId] = useState<HscGroupId>('science');
  const [bqType, setBqType] = useState<'mcq' | 'cq'>('cq');
  const [bqContent, setBqContent] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('verified');
  const [source, setSource] = useState('Official Board Question Archive');
  const [isPublished, setIsPublished] = useState(true);
  const [bulkJson, setBulkJson] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadMeta = async () => {
    const [subjs, chs] = await Promise.all([
      fetchSubjects(true),
      fetchChapters(undefined, true),
    ]);
    setSubjects(subjs);
    setChapters(chs);
    if (!subjectId && subjs.length > 0) setSubjectId(subjs[0].id);
    if (!chapterId && chs.length > 0) setChapterId(chs[0].id);
  };

  const loadPage = async (reset: boolean, subjFilter = filterSubjectId) => {
    setLoadingPage(true);
    try {
      if (mode === 'cq') {
        const page = await fetchCqQuestionsPage({
          subjectId: subjFilter || undefined,
          pageSize: 25,
          cursor: reset ? null : cqCursor,
          includeDrafts: true,
        });
        setCqs((prev) => (reset ? page.items : [...prev, ...page.items]));
        setCqCursor(page.lastDoc);
        setHasMore(page.hasMore);
      } else {
        const page = await fetchBoardQuestionsPage({
          subjectId: subjFilter || undefined,
          pageSize: 30,
          cursor: reset ? null : bqCursor,
          includeDrafts: true,
        });
        setBqs((prev) => (reset ? page.items : [...prev, ...page.items]));
        setBqCursor(page.lastDoc);
        setHasMore(page.hasMore);
      }
    } finally {
      setLoadingPage(false);
    }
  };

  useEffect(() => {
    void loadMeta();
    void loadPage(true, '');
  }, [mode]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.canEditContent) return;
    if (mode === 'cq') {
      if (!stem.trim() || !partKa.trim() || !partKha.trim() || !partGa.trim() || !partGha.trim()) return;
      await upsertCqQuestion(
        {
          id: editId,
          stem,
          partKa,
          partKha,
          partGa,
          partGha,
          modelAnswerKa: '',
          modelAnswerKha: '',
          modelAnswerGa: modelGa,
          modelAnswerGha: '',
          markingGuideline: guideline,
          writingGuidelines: writingGuidelines.trim() || undefined,
          subjectId,
          chapterId,
          source,
          verificationStatus,
          isPublished,
        },
        !editId,
        actor
      );
      setEditId('');
      setStem('');
      setPartKa('');
      setPartKha('');
      setPartGa('');
      setPartGha('');
      setModelGa('');
      setGuideline('');
      setWritingGuidelines('');
      setFeedback(t('CQ সংরক্ষিত হয়েছে।', 'CQ saved.'));
    } else {
      if (!bqContent.trim()) return;
      await upsertBoardQuestion(
        {
          id: editId,
          board,
          year,
          groupId,
          subjectId,
          chapterId,
          questionType: bqType,
          content: bqContent,
          source,
          sourceCategory: verificationStatus === 'verified' ? 'board' : 'practice',
          verificationStatus,
          isPublished,
        },
        !editId,
        actor
      );
      setEditId('');
      setBqContent('');
      setFeedback(t('বোর্ড প্রশ্ন সংরক্ষিত হয়েছে।', 'Board question saved.'));
    }
    void loadPage(true);
  };

  const handleBulkImport = async () => {
    if (!actor.canEditContent || !subjectId || !bulkJson.trim()) return;
    try {
      const parsed = JSON.parse(bulkJson.trim());
      if (!Array.isArray(parsed)) {
        setFeedback(t('JSON Array ফরম্যাট আবশ্যক।', 'Please enter a valid JSON array.'));
        return;
      }
      if (mode === 'cq') {
        const rows = parsed
          .slice(0, 150)
          .filter((r) => r.stem && r.partKa && r.partKha && r.partGa && r.partGha)
          .map((r) => ({
            stem: String(r.stem),
            partKa: String(r.partKa),
            partKha: String(r.partKha),
            partGa: String(r.partGa),
            partGha: String(r.partGha),
            modelAnswerKa: String(r.modelAnswerKa || ''),
            modelAnswerKha: String(r.modelAnswerKha || ''),
            modelAnswerGa: String(r.modelAnswerGa || ''),
            modelAnswerGha: String(r.modelAnswerGha || ''),
            markingGuideline: String(r.markingGuideline || 'ক=১, খ=২, গ=৩, ঘ=৪'),
            writingGuidelines: r.writingGuidelines ? String(r.writingGuidelines) : undefined,
            subjectId: r.subjectId || subjectId,
            chapterId: r.chapterId || chapterId,
            classId: r.classId || 'class-10',
            source: String(r.source || 'Bulk CQ Import'),
            verificationStatus: (r.verificationStatus || 'verified') as VerificationStatus,
          }));
        const count = await bulkImportCqQuestions(rows, actor);
        setFeedback(t(`${count}টি CQ ইম্পোর্ট হয়েছে।`, `Bulk imported ${count} CQs.`));
      } else {
        const rows = parsed
          .slice(0, 200)
          .filter((r) => r.content && r.board && r.year)
          .map((r) => ({
            board: r.board as EducationBoard,
            year: Number(r.year),
            classId: r.classId || 'class-10',
            groupId: (r.groupId || groupId) as HscGroupId,
            subjectId: r.subjectId || subjectId,
            chapterId: r.chapterId || chapterId || '',
            questionType: (r.questionType || 'cq') as 'mcq' | 'cq',
            content: String(r.content),
            source: String(r.source || `${r.board} Board ${r.year}`),
            sourceCategory: 'board' as QuestionSourceBucket,
            verificationStatus: (r.verificationStatus || 'verified') as VerificationStatus,
            isPublished: r.isPublished !== false,
          }));
        const count = await bulkImportBoardQuestions(rows, actor);
        setFeedback(t(`${count}টি বোর্ড প্রশ্ন ইম্পোর্ট হয়েছে।`, `Bulk imported ${count} board questions.`));
      }
      setBulkJson('');
      void loadPage(true);
    } catch {
      setFeedback(t('সঠিক JSON ফরম্যাট নয়।', 'Invalid JSON format.'));
    }
  };

  return (
    <div className="space-y-6">
      {actor.canEditContent && (
        <>
          <form onSubmit={handleSave} className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
            <h2 className="font-display text-base font-semibold">
              {mode === 'cq'
                ? editId ? t('CQ সম্পাদনা', 'Edit Creative Question') : t('নতুন CQ যোগ করুন', 'Add Creative Question')
                : editId ? t('বোর্ড প্রশ্ন সম্পাদনা', 'Edit Board Question') : t('নতুন বোর্ড প্রশ্ন যোগ করুন', 'Add Board Question')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.nameBn}</option>)}
              </select>
              <select value={chapterId} onChange={(e) => setChapterId(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
                {chapters.filter((c) => !subjectId || c.subjectId === subjectId).map((c) => <option key={c.id} value={c.id}>{c.titleBn}</option>)}
              </select>
              <select value={verificationStatus} onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
                <option value="verified">Verified</option>
                <option value="pending">Pending</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            {mode === 'cq' ? (
              <>
                <textarea rows={2} placeholder={t('উদ্দীপক (Stem)', 'Stem')} value={stem} onChange={(e) => setStem(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" placeholder="ক" value={partKa} onChange={(e) => setPartKa(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
                  <input type="text" placeholder="খ" value={partKha} onChange={(e) => setPartKha(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
                  <input type="text" placeholder="গ" value={partGa} onChange={(e) => setPartGa(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
                  <input type="text" placeholder="ঘ" value={partGha} onChange={(e) => setPartGha(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
                </div>
                <input type="text" placeholder={t('নমুনা উত্তর (গ)', 'Model Answer (Ga)')} value={modelGa} onChange={(e) => setModelGa(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" placeholder={t('মানবণ্টন নির্দেশিকা', 'Marking Guideline')} value={guideline} onChange={(e) => setGuideline(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
                  <input type="text" placeholder={t('উত্তর লেখার নির্দেশনা', 'Writing Guidelines')} value={writingGuidelines} onChange={(e) => setWritingGuidelines(e.target.value)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <select value={board} onChange={(e) => setBoard(e.target.value as EducationBoard)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
                    {(['Dhaka', 'Rajshahi', 'Cumilla', 'Jashore', 'Chattogram', 'Barishal', 'Sylhet', 'Dinajpur', 'Mymensingh', 'Madrasah', 'Technical'] as EducationBoard[]).map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                  <input type="number" min={2010} max={2030} value={year} onChange={(e) => setYear(Number(e.target.value))} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                  <select value={groupId} onChange={(e) => setGroupId(e.target.value as HscGroupId)} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
                    <option value="general">General (Class 6–8)</option>
                    <option value="science">Science</option>
                    <option value="humanities">Humanities</option>
                    <option value="business-studies">Business Studies</option>
                  </select>
                  <select value={bqType} onChange={(e) => setBqType(e.target.value as 'mcq' | 'cq')} className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm">
                    <option value="cq">CQ</option>
                    <option value="mcq">MCQ</option>
                  </select>
                </div>
                <textarea rows={3} placeholder={t('প্রশ্নের বিবরণ', 'Board question content')} value={bqContent} onChange={(e) => setBqContent(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
                <input type="text" placeholder={t('প্রশ্নের উৎস (যেমন Dhaka Board SSC 2024)', 'Source citation (e.g. Dhaka Board SSC 2024)')} value={source} onChange={(e) => setSource(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm" />
              </>
            )}

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs">
                <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
                <span>{t('প্রকাশিত', 'Published')}</span>
              </label>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold">
                {t('সংরক্ষণ করুন', 'Save')}
              </button>
            </div>
            {feedback && <p className="text-xs text-[#203A32] dark:text-[#D8B878]">{feedback}</p>}
          </form>

          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold">
              {mode === 'cq' ? t('বাল্ক CQ JSON ইম্পোর্ট', 'Bulk CQ JSON Import') : t('বাল্ক বোর্ড প্রশ্ন JSON ইম্পোর্ট', 'Bulk Board Question JSON Import')}
            </h3>
            <textarea
              rows={3}
              value={bulkJson}
              onChange={(e) => setBulkJson(e.target.value)}
              placeholder={mode === 'cq' ? '[{"stem":"...","partKa":"...","partKha":"...","partGa":"...","partGha":"..."}]' : '[{"board":"Dhaka","year":2024,"questionType":"cq","content":"...","source":"Dhaka Board SSC 2024"}]'}
              className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-mono"
            />
            <button
              type="button"
              onClick={handleBulkImport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t('JSON ইম্পোর্ট করুন', 'Import JSON Batch')}</span>
            </button>
          </div>
        </>
      )}

      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] overflow-hidden">
        <div className="p-4 border-b border-[#202824]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold">
            {mode === 'cq'
              ? t(`সংরক্ষিত CQ (${cqs.length}টি লোড হয়েছে)`, `Firestore CQs (${cqs.length} loaded)`)
              : t(`সংরক্ষিত বোর্ড প্রশ্ন (${bqs.length}টি লোড হয়েছে)`, `Firestore Board Questions (${bqs.length} loaded)`)}
          </span>
          <select
            value={filterSubjectId}
            onChange={(e) => {
              const nextSub = e.target.value;
              setFilterSubjectId(nextSub);
              void loadPage(true, nextSub);
            }}
            className="px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
          >
            <option value="">{t('সকল বিষয়', 'All Subjects')}</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.nameBn}</option>
            ))}
          </select>
        </div>

        <div className="divide-y divide-[#202824]/10 dark:divide-white/10">
          {mode === 'cq'
            ? cqs.map((q) => (
                <div key={q.id} className="p-4 flex items-start justify-between gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="font-medium line-clamp-2">{q.stem}</p>
                    <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
                      {q.subjectId} · {q.verificationStatus} · {q.isPublished ? 'Published' : 'Draft'}
                    </p>
                  </div>
                  {actor.canEditContent && (
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditId(q.id);
                          setSubjectId(q.subjectId);
                          setChapterId(q.chapterId);
                          setStem(q.stem);
                          setPartKa(q.partKa);
                          setPartKha(q.partKha);
                          setPartGa(q.partGa);
                          setPartGha(q.partGha);
                          setModelGa(q.modelAnswerGa);
                          setGuideline(q.markingGuideline);
                          setWritingGuidelines(q.writingGuidelines || '');
                          setSource(q.source);
                          setVerificationStatus(q.verificationStatus);
                          setIsPublished(q.isPublished);
                        }}
                        className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                      >
                        {t('সম্পাদনা', 'Edit')}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteCqQuestion(q.id, actor);
                          void loadPage(true);
                        }}
                        className="text-red-700 dark:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))
            : bqs.map((b) => (
                <div key={b.id} className="p-4 flex items-start justify-between gap-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-xs text-[#315B4D] dark:text-[#D8B878]">
                      {b.board} {b.year} · {b.questionType.toUpperCase()} · {b.verificationStatus}
                    </p>
                    <p className="line-clamp-2">{b.content}</p>
                  </div>
                  {actor.canEditContent && (
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditId(b.id);
                          setBoard(b.board);
                          setYear(b.year);
                          setGroupId(b.groupId);
                          setSubjectId(b.subjectId);
                          setChapterId(b.chapterId || '');
                          setBqType(b.questionType);
                          setBqContent(b.content);
                          setSource(b.source);
                          setVerificationStatus(b.verificationStatus);
                          setIsPublished(b.isPublished !== false);
                        }}
                        className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                      >
                        {t('সম্পাদনা', 'Edit')}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteBoardQuestion(b.id, actor);
                          void loadPage(true);
                        }}
                        className="text-red-700 dark:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
        </div>

        {hasMore && (
          <div className="p-4 border-t border-[#202824]/10 dark:border-white/10 text-center">
            <button
              type="button"
              disabled={loadingPage}
              onClick={() => void loadPage(false)}
              className="px-4 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold disabled:opacity-50"
            >
              {loadingPage ? t('লোড হচ্ছে...', 'Loading...') : t('আরও প্রশ্ন লোড করুন', 'Load Next Page')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
