import React, { useEffect, useState } from 'react';
import { BookOpenCheck, Languages, Plus, Save, Trash2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { ALL_CLASS_OPTIONS } from '../../data/schoolCurriculumPack';
import {
  DEFAULT_SSC_ENGLISH_BLUEPRINT,
  SSC_ENGLISH_SECTION_META,
} from '../../data/class10/class10EnglishBank';
import { DEFAULT_HSC2_ENGLISH_BLUEPRINT } from '../../data/hsc2/hsc2EnglishBank';
import {
  deleteBookDoc,
  deleteEnglishTask,
  fetchBooks,
  fetchEnglishBlueprint,
  fetchEnglishTasks,
  fetchSubjects,
  saveEnglishBlueprint,
  upsertBook,
  upsertEnglishTask,
} from '../../services/firestoreService';
import {
  Book,
  DifficultyLevel,
  EnglishBlueprintSection,
  EnglishExamBlueprint,
  EnglishPaperType,
  EnglishSectionType,
  EnglishTaskItem,
  HscGroupId,
  Subject,
} from '../../types';

interface ActorInfo {
  uid: string;
  email: string;
  canEditContent: boolean;
}

export function AdminBooksSection({ actor }: { actor: ActorInfo }) {
  const { t, lang } = useLanguage();
  const [books, setBooks] = useState<Book[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [filterClassId, setFilterClassId] = useState<string>('class-10');

  const [editId, setEditId] = useState('');
  const [classId, setClassId] = useState('class-10');
  const [subjectId, setSubjectId] = useState('');
  const [groupIds, setGroupIds] = useState<HscGroupId[]>(['science']);
  const [paper, setPaper] = useState<'Single' | '1st Paper' | '2nd Paper'>('Single');
  const [code, setCode] = useState('');
  const [titleBn, setTitleBn] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [publisher, setPublisher] = useState('NCTB');
  const [order, setOrder] = useState(1);
  const [isPublished, setIsPublished] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = async () => {
    const [bList, sList] = await Promise.all([
      fetchBooks(undefined, true),
      fetchSubjects(true),
    ]);
    setBooks(bList);
    setSubjects(sList);
    if (!subjectId && sList.length > 0) {
      const c10First = sList.find((s) => s.classId === 'class-10');
      setSubjectId(c10First?.id || sList[0].id);
    }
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
    if (!classId || !subjectId || !titleBn.trim() || !titleEn.trim() || groupIds.length === 0) {
      setFeedback(t('সকল প্রয়োজনীয় তথ্য দিন।', 'Fill class, subject, titles, and at least one group.'));
      return;
    }
    await upsertBook(
      {
        id: editId,
        classId,
        subjectId,
        groupIds,
        paper,
        code: code.trim(),
        titleBn: titleBn.trim(),
        titleEn: titleEn.trim(),
        publisher: publisher.trim() || 'NCTB',
        order,
        isPublished,
      },
      !editId,
      actor
    );
    setEditId('');
    setCode('');
    setTitleBn('');
    setTitleEn('');
    setFeedback(t('বই সংরক্ষিত হয়েছে।', 'Book saved successfully.'));
    void load();
  };

  const visibleBooks = books.filter((b) => filterClassId === 'all' || b.classId === filterClassId);

  return (
    <div className="space-y-6">
      {actor.canEditContent && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold flex items-center gap-2">
              <BookOpenCheck className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" />
              <span>{editId ? t('বই সম্পাদনা', 'Edit Textbook') : t('নতুন পাঠ্যবই যোগ করুন', 'Add NCTB Textbook')}</span>
            </h2>
            {editId && (
              <button
                type="button"
                onClick={() => {
                  setEditId('');
                  setTitleBn('');
                  setTitleEn('');
                  setCode('');
                }}
                className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
              >
                {t('নতুন বই যোগ করুন', 'Cancel Edit')}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              {ALL_CLASS_OPTIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === 'bn' ? c.nameBn : c.nameEn}
                </option>
              ))}
            </select>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              {subjects
                .filter((s) => !classId || s.classId === classId)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameBn} ({s.code})
                  </option>
                ))}
            </select>
            <select
              value={paper}
              onChange={(e) => setPaper(e.target.value as 'Single' | '1st Paper' | '2nd Paper')}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              <option value="Single">Single Paper</option>
              <option value="1st Paper">1st Paper</option>
              <option value="2nd Paper">2nd Paper</option>
            </select>
            <input
              type="text"
              placeholder={t('বই কোড (যেমন 101)', 'Book Code (e.g. 101)')}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder={t('বইয়ের নাম (বাংলা)', 'Book Title (Bn)')}
              value={titleBn}
              onChange={(e) => setTitleBn(e.target.value)}
              className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <input
              type="text"
              placeholder="Book Title (English)"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <input
              type="number"
              min={1}
              max={100}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              placeholder="Order"
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              {(['general', 'science', 'humanities', 'business-studies'] as HscGroupId[]).map((g) => (
                <label key={g} className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={groupIds.includes(g)} onChange={() => toggleGroup(g)} />
                  <span>{g}</span>
                </label>
              ))}
              <input
                type="text"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                placeholder="Publisher"
                className="px-2.5 py-1 rounded border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs w-28"
              />
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
                <span>{t('প্রকাশিত', 'Published')}</span>
              </label>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('বই সংরক্ষণ করুন', 'Save Book')}</span>
            </button>
          </div>
          {feedback && <p className="text-xs text-[#203A32] dark:text-[#D8B878]">{feedback}</p>}
        </form>
      )}

      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold">
            {t(`সংরক্ষিত পাঠ্যবই (${visibleBooks.length})`, `Saved Textbooks (${visibleBooks.length})`)}
          </h3>
          <select
            value={filterClassId}
            onChange={(e) => setFilterClassId(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
          >
            <option value="all">{t('সকল শ্রেণি', 'All Classes')}</option>
            {ALL_CLASS_OPTIONS.map((c) => (
              <option key={c.id} value={c.id}>
                {lang === 'bn' ? c.nameBn : c.nameEn}
              </option>
            ))}
          </select>
        </div>

        <div className="divide-y divide-[#202824]/10 dark:divide-white/10">
          {visibleBooks.length === 0 ? (
            <p className="py-6 text-sm text-center text-[#202824]/65 dark:text-[#F2EFE9]/65">
              {t('এই শ্রেণিতে কোনো কাস্টম বই যুক্ত নেই। ওভারভিউ থেকে NCTB সিংক করুন অথবা উপরে যোগ করুন।', 'No Firestore books in this class yet. Sync starter pack or add above.')}
            </p>
          ) : (
            visibleBooks.map((b) => (
              <div key={b.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold">
                    {b.order}. {b.titleBn} ({b.code || b.subjectId})
                  </p>
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                    {b.titleEn} · {b.paper || 'Single'} · {b.groupIds.join(', ')} · {b.isPublished ? 'Published' : 'Draft'}
                  </p>
                </div>
                {actor.canEditContent && (
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditId(b.id);
                        setClassId(b.classId);
                        setSubjectId(b.subjectId);
                        setGroupIds(b.groupIds);
                        setPaper((b.paper as 'Single' | '1st Paper' | '2nd Paper') || 'Single');
                        setCode(b.code);
                        setTitleBn(b.titleBn);
                        setTitleEn(b.titleEn);
                        setPublisher(b.publisher || 'NCTB');
                        setOrder(b.order);
                        setIsPublished(b.isPublished);
                      }}
                      className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      {t('সম্পাদনা', 'Edit')}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteBookDoc(b.id, actor);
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
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminSscEnglishSection({ actor }: { actor: ActorInfo }) {
  const { t, lang } = useLanguage();
  const [targetClassId, setTargetClassId] = useState<'class-10' | 'hsc-2nd'>('class-10');
  const [blueprint, setBlueprint] = useState<EnglishExamBlueprint>(DEFAULT_SSC_ENGLISH_BLUEPRINT);
  const [tasks, setTasks] = useState<EnglishTaskItem[]>([]);
  const [savingBp, setSavingBp] = useState(false);
  const [bpMsg, setBpMsg] = useState<string | null>(null);

  // Task Form State
  const [editId, setEditId] = useState('');
  const [paper, setPaper] = useState<EnglishPaperType>('1st Paper');
  const [sectionType, setSectionType] = useState<EnglishSectionType>('seen_passage');
  const [title, setTitle] = useState('');
  const [passageText, setPassageText] = useState('');
  const [prompt, setPrompt] = useState('');
  const [marks, setMarks] = useState(10);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('medium');
  const [modelAnswer, setModelAnswer] = useState('');
  const [explanation, setExplanation] = useState('');
  const [grammarRule, setGrammarRule] = useState('');
  const [writingTips, setWritingTips] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [taskMsg, setTaskMsg] = useState<string | null>(null);

  const load = async (cls: 'class-10' | 'hsc-2nd' = targetClassId) => {
    const [bp, taskList] = await Promise.all([
      fetchEnglishBlueprint(cls),
      fetchEnglishTasks({ classId: cls }, true),
    ]);
    setBlueprint(bp);
    setTasks(taskList);
  };

  useEffect(() => {
    setBlueprint(
      targetClassId === 'hsc-2nd'
        ? DEFAULT_HSC2_ENGLISH_BLUEPRINT
        : DEFAULT_SSC_ENGLISH_BLUEPRINT
    );
    setEditId('');
    void load(targetClassId);
  }, [targetClassId]);

  const updateSectionField = (
    idx: number,
    patch: Partial<EnglishBlueprintSection>
  ) => {
    setBlueprint((prev) => {
      const next = [...prev.sections];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, sections: next };
    });
  };

  const handleSaveBlueprint = async () => {
    if (!actor.canEditContent || savingBp) return;
    setSavingBp(true);
    setBpMsg(null);
    try {
      await saveEnglishBlueprint(
        {
          id: blueprint.id,
          classId: blueprint.classId,
          titleBn: blueprint.titleBn,
          titleEn: blueprint.titleEn,
          paper1TotalMarks: blueprint.paper1TotalMarks,
          paper2TotalMarks: blueprint.paper2TotalMarks,
          sections: blueprint.sections,
        },
        actor
      );
      setBpMsg(t('SSC English পরীক্ষার কাঠামো ও নম্বর বণ্টন সংরক্ষিত হয়েছে।', 'SSC English exam blueprint and marks saved.'));
    } catch (err) {
      setBpMsg(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSavingBp(false);
    }
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.canEditContent || !title.trim() || !prompt.trim() || !modelAnswer.trim()) {
      setTaskMsg(t('শিরোনাম, প্রশ্ন ও আদর্শ উত্তর আবশ্যক।', 'Title, prompt, and model answer are required.'));
      return;
    }
    await upsertEnglishTask(
      {
        id: editId,
        classId: targetClassId,
        paper,
        sectionType,
        title: title.trim(),
        passageText: passageText.trim() || undefined,
        prompt: prompt.trim(),
        marks,
        difficulty,
        modelAnswer: modelAnswer.trim(),
        explanation: explanation.trim(),
        grammarRule: grammarRule.trim() || undefined,
        writingTips: writingTips.trim() || undefined,
        source: targetClassId === 'hsc-2nd' ? 'RH Learn HSC English Admin' : 'RH Learn SSC English Admin',
        isPublished,
      },
      !editId,
      actor
    );
    setEditId('');
    setTitle('');
    setPassageText('');
    setPrompt('');
    setModelAnswer('');
    setExplanation('');
    setGrammarRule('');
    setWritingTips('');
    setTaskMsg(t('ইংরেজি টাস্ক সংরক্ষিত হয়েছে।', 'SSC English task saved.'));
    void load();
  };

  return (
    <div className="space-y-6">
      {/* Exam Blueprint Marks & Sections Editor */}
      <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold flex items-center gap-2">
              <Languages className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" />
              <span>
                {targetClassId === 'hsc-2nd'
                  ? t('HSC English (দ্বাদশ শ্রেণি) নম্বর বণ্টন ও কাঠামো', 'HSC English (Class 12) Marks & Exam Blueprint')
                  : t('SSC English নম্বর বণ্টন ও কাঠামো (Blueprint)', 'SSC English Marks & Exam Blueprint')}
              </span>
            </h2>
            <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
              {t('সর্বশেষ বোর্ড নির্দেশনা অনুযায়ী প্রতিটি অংশের নম্বর, প্রশ্ন সংখ্যা ও সক্রিয়তা পরিবর্তন করুন।', 'Adjust Paper 1 & 2 marks, question counts, and section visibility per board guidelines.')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setTargetClassId('class-10')}
                className={`px-2.5 py-1 rounded-md font-semibold ${
                  targetClassId === 'class-10'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                }`}
              >
                Class 10 (SSC)
              </button>
              <button
                type="button"
                onClick={() => setTargetClassId('hsc-2nd')}
                className={`px-2.5 py-1 rounded-md font-semibold ${
                  targetClassId === 'hsc-2nd'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                }`}
              >
                Class 12 (HSC)
              </button>
            </div>
          {actor.canEditContent && (
            <button
              type="button"
              disabled={savingBp}
              onClick={handleSaveBlueprint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingBp ? t('সংরক্ষণ হচ্ছে...', 'Saving...') : t('কাঠামো সংরক্ষণ করুন', 'Save Blueprint')}</span>
            </button>
          )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-xs space-y-1">
            <span className="font-semibold">{t('১ম পত্র মোট নম্বর (Paper 1 Total)', 'Paper 1 Total Marks')}</span>
            <input
              type="number"
              min={10}
              max={200}
              value={blueprint.paper1TotalMarks}
              onChange={(e) => setBlueprint({ ...blueprint, paper1TotalMarks: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] font-mono text-sm"
            />
          </label>
          <label className="text-xs space-y-1">
            <span className="font-semibold">{t('২য় পত্র মোট নম্বর (Paper 2 Total)', 'Paper 2 Total Marks')}</span>
            <input
              type="number"
              min={10}
              max={200}
              value={blueprint.paper2TotalMarks}
              onChange={(e) => setBlueprint({ ...blueprint, paper2TotalMarks: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] font-mono text-sm"
            />
          </label>
        </div>

        {bpMsg && <p className="text-xs font-medium text-[#203A32] dark:text-[#D8B878]">{bpMsg}</p>}

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-[#202824]/10 dark:border-white/10 text-[#202824]/65 dark:text-[#F2EFE9]/65">
                <th className="py-2 pr-2">{t('সক্রিয়', 'On')}</th>
                <th className="py-2 pr-2">{t('পত্র', 'Paper')}</th>
                <th className="py-2 pr-2">{t('অংশ (Section)', 'Section')}</th>
                <th className="py-2 pr-2">{t('প্রশ্ন', 'Qs')}</th>
                <th className="py-2 pr-2">{t('নম্বর', 'Marks')}</th>
                <th className="py-2">{t('নির্দেশনা', 'Guidelines')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#202824]/10 dark:divide-white/10">
              {blueprint.sections.map((sec, idx) => (
                <tr key={sec.sectionType}>
                  <td className="py-2 pr-2">
                    <input
                      type="checkbox"
                      checked={sec.isEnabled}
                      onChange={(e) => updateSectionField(idx, { isEnabled: e.target.checked })}
                    />
                  </td>
                  <td className="py-2 pr-2 whitespace-nowrap font-mono">{sec.paper}</td>
                  <td className="py-2 pr-2 font-medium min-w-[160px]">
                    {lang === 'bn' ? sec.titleBn : sec.titleEn}
                  </td>
                  <td className="py-2 pr-2">
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={sec.questionCount}
                      onChange={(e) => updateSectionField(idx, { questionCount: Number(e.target.value) })}
                      className="w-14 px-2 py-1 rounded border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] font-mono"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={sec.marks}
                      onChange={(e) => updateSectionField(idx, { marks: Number(e.target.value) })}
                      className="w-14 px-2 py-1 rounded border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] font-mono"
                    />
                  </td>
                  <td className="py-2">
                    <input
                      type="text"
                      value={sec.guidelines || ''}
                      onChange={(e) => updateSectionField(idx, { guidelines: e.target.value })}
                      className="w-full min-w-[200px] px-2 py-1 rounded border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714]"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* English Task Manager */}
      {actor.canEditContent && (
        <form
          onSubmit={handleSaveTask}
          className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3"
        >
          <h3 className="font-display text-base font-semibold">
            {editId ? t('ইংরেজি টাস্ক সম্পাদনা', 'Edit English Practice Task') : t('নতুন SSC English টাস্ক যোগ করুন', 'Add SSC English Practice Task')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={paper}
              onChange={(e) => setPaper(e.target.value as EnglishPaperType)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              <option value="1st Paper">1st Paper</option>
              <option value="2nd Paper">2nd Paper</option>
            </select>
            <select
              value={sectionType}
              onChange={(e) => setSectionType(e.target.value as EnglishSectionType)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              {(Object.keys(SSC_ENGLISH_SECTION_META) as EnglishSectionType[]).map((key) => (
                <option key={key} value={key}>
                  {SSC_ENGLISH_SECTION_META[key].labelEn}
                </option>
              ))}
            </select>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            <input
              type="number"
              min={1}
              max={50}
              value={marks}
              onChange={(e) => setMarks(Number(e.target.value))}
              placeholder="Marks"
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
            />
          </div>
          <input
            type="text"
            placeholder={t('টাস্কের শিরোনাম', 'Task Title')}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
          />
          <textarea
            rows={2}
            placeholder={t('প্যাসেজ টেক্সট (ঐচ্ছিক)', 'Passage Text (optional for Seen/Unseen/Cloze)')}
            value={passageText}
            onChange={(e) => setPassageText(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
          />
          <textarea
            rows={2}
            placeholder={t('প্রশ্ন / নির্দেশনা (Prompt)', 'Question / Prompt')}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
          />
          <textarea
            rows={2}
            placeholder={t('আদর্শ উত্তর (Model Answer)', 'Model Answer')}
            value={modelAnswer}
            onChange={(e) => setModelAnswer(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder={t('ব্যাখ্যা', 'Explanation')}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <input
              type="text"
              placeholder={t('ব্যাকরণ সূত্র (Grammar Rule)', 'Grammar Rule (optional)')}
              value={grammarRule}
              onChange={(e) => setGrammarRule(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <input
              type="text"
              placeholder={t('লেখার টিপস (Writing Tips)', 'Writing Tips (optional)')}
              value={writingTips}
              onChange={(e) => setWritingTips(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
          </div>
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
              <span>{t('প্রকাশিত', 'Published')}</span>
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('টাস্ক সংরক্ষণ করুন', 'Save Task')}</span>
            </button>
          </div>
          {taskMsg && <p className="text-xs text-[#203A32] dark:text-[#D8B878]">{taskMsg}</p>}
        </form>
      )}

      {/* Existing Tasks List */}
      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
        {tasks.map((task) => (
          <div key={task.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <div>
              <p className="font-semibold">{task.title}</p>
              <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
                {task.paper} · {SSC_ENGLISH_SECTION_META[task.sectionType]?.labelEn || task.sectionType} · {task.marks} marks · {task.isPublished ? 'Published' : 'Draft'}
              </p>
            </div>
            {actor.canEditContent && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditId(task.id);
                    setPaper(task.paper);
                    setSectionType(task.sectionType);
                    setTitle(task.title);
                    setPassageText(task.passageText || '');
                    setPrompt(task.prompt);
                    setMarks(task.marks);
                    setDifficulty(task.difficulty);
                    setModelAnswer(task.modelAnswer);
                    setExplanation(task.explanation);
                    setGrammarRule(task.grammarRule || '');
                    setWritingTips(task.writingTips || '');
                    setIsPublished(task.isPublished);
                  }}
                  className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                >
                  {t('সম্পাদনা', 'Edit')}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteEnglishTask(task.id, actor);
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
