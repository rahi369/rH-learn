import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Camera,
  CheckCircle2,
  FileText,
  Flag,
  Loader2,
  MessageSquare,
  Save,
  Send,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { FormattedMathText } from '../../components/FormattedMathText';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { postAiJson, resolveApiUrl, streamAiSse } from '../../services/aiClient';
import { HSC_LESSONS_PACK, HSC_RESOURCES_PACK, HSC_SUBJECTS_PACK } from '../../data/hscCurriculumPack';
import { ALL_CLASS_OPTIONS, SCHOOL_SUBJECTS_PACK } from '../../data/schoolCurriculumPack';
import {
  createSupportTicket,
  fetchAiAssistantConfig,
  fetchDeveloperProfile,
  fetchPracticeSessions,
  fetchSubjectProgress,
  savePersonalNote,
} from '../../services/firestoreService';
import { academicYearToClassId, matchesStudentClassAndGroup } from '../../services/studyExtrasService';
import { enqueueOfflineAction } from '../../services/offlineSyncService';
import { DEFAULT_AI_ASSISTANT_CONFIG, DEFAULT_DEVELOPER_PROFILE } from '../../data/developerProfile';
import { AiAssistantConfig, AiChatMessage, DeveloperProfileConfig } from '../../types';

type AiToolTab = 'chat' | 'notes' | 'plan' | 'weakness';

interface WeaknessReport {
  summary: string;
  weakTopics: string[];
  strongAreas: string[];
  actionPlan: string[];
  recommendedDailyMinutes: number;
}

export function AiAssistantPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialTabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<AiToolTab>(
    initialTabParam === 'weakness' || initialTabParam === 'notes' || initialTabParam === 'plan'
      ? initialTabParam
      : 'chat'
  );
  const [aiReady, setAiReady] = useState<boolean | null>(null);
  const [aiConfig, setAiConfig] = useState<AiAssistantConfig>(DEFAULT_AI_ASSISTANT_CONFIG);
  const [devProfile, setDevProfile] = useState<DeveloperProfileConfig>(DEFAULT_DEVELOPER_PROFILE);
  const [showLocalNotes, setShowLocalNotes] = useState(false);

  const studentClassId = academicYearToClassId(profile?.classId || profile?.academicYear);
  const allMergedSubjects = useMemo(
    () => [...SCHOOL_SUBJECTS_PACK, ...HSC_SUBJECTS_PACK],
    []
  );

  const dynamicSubjectOptions = useMemo(() => {
    const classMeta = ALL_CLASS_OPTIONS.find((c) => c.id === studentClassId);
    const generalLabel = classMeta
      ? `${lang === 'bn' ? classMeta.nameBn : classMeta.nameEn} (${t('সকল বিষয়', 'All Subjects')})`
      : t('Class 6–12 NCTB (সকল বিষয়)', 'Class 6–12 NCTB (All Subjects)');

    const relevant = allMergedSubjects.filter((s) =>
      matchesStudentClassAndGroup(
        s,
        studentClassId,
        profile?.groupId || 'all',
        studentClassId === 'all'
      )
    );
    const list =
      profile && relevant.length > 0
        ? relevant
        : allMergedSubjects;
    return [
      generalLabel,
      ...list.map((s) => (lang === 'bn' ? s.nameBn : s.nameEn)),
    ];
  }, [allMergedSubjects, lang, profile, studentClassId, t]);

  const [subject, setSubject] = useState<string>(dynamicSubjectOptions[0] || 'Class 6–12 NCTB');
  useEffect(() => {
    if (dynamicSubjectOptions[0]) {
      setSubject(dynamicSubjectOptions[0]);
    }
  }, [dynamicSubjectOptions]);

  const [chatMode, setChatMode] = useState<'tutor' | 'note_maker'>('tutor');
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('image/jpeg');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNoteMsg, setSavedNoteMsg] = useState<string | null>(null);
  const [reportedMessageIds, setReportedMessageIds] = useState<Record<string, boolean>>({});
  const [reportingMsgId, setReportingMsgId] = useState<string | null>(null);

  // Chapter Summary & Study Plan Generator state
  const [chapterInput, setChapterInput] = useState('');
  const [noteType, setNoteType] = useState<'summary' | 'revision_notes'>('summary');
  const [planDays, setPlanDays] = useState(7);
  const [planHours, setPlanHours] = useState(2);
  const [guideResult, setGuideResult] = useState('');
  const [guideLoading, setGuideLoading] = useState(false);
  const [guideError, setGuideError] = useState<string | null>(null);

  // Weakness Analyzer state
  const [weaknessLoading, setWeaknessLoading] = useState(false);
  const [weaknessError, setWeaknessError] = useState<string | null>(null);
  const [weaknessReport, setWeaknessReport] = useState<WeaknessReport | null>(null);

  useEffect(() => {
    let active = true;
    fetch(resolveApiUrl('/api/health'))
      .then((res) => res.json())
      .then((data) => {
        if (active) setAiReady(Boolean(data?.aiReady));
      })
      .catch(() => {
        if (active) setAiReady(false);
      });
    void Promise.all([
      fetchAiAssistantConfig().catch(() => DEFAULT_AI_ASSISTANT_CONFIG),
      fetchDeveloperProfile().catch(() => DEFAULT_DEVELOPER_PROFILE),
    ]).then(([cfg, prof]) => {
      if (!active) return;
      setAiConfig(cfg);
      setDevProfile(prof);
    });
    return () => {
      active = false;
    };
  }, []);

  const quickPrompts =
    lang === 'bn'
      ? [
          'RH Learn ও এর নির্মাতা Md. Humaun Husen Rahi সম্পর্কে সংক্ষেপে জানাও',
          'এই MCQ-টি সমাধান করে দাও ও ভুল অপশন কেন ভুল বোঝাও',
          'একটি বোর্ড CQ (ক, খ, গ, ঘ) কাঠামো অনুযায়ী উত্তর লেখার কৌশল দেখাও',
          'ভেক্টরের ডট ও ক্রস গুণনের গাণিতিক প্রমাণ ধাপে ধাপে সমাধান করো',
          'ত্রিকোণমিতি ও জ্যামিতির জরুরি সূত্রগুলোর সংক্ষিপ্ত রিভিশন নোট তৈরি করো',
          'আগামী ৭ দিনের জন্য আমার শ্রেণির দৈনিক ২ ঘণ্টার স্টাডি প্ল্যান বানিয়ে দাও',
        ]
      : [
          'Tell me about RH Learn and its Founder Md. Humaun Husen Rahi',
          'Solve an MCQ step by step and explain why wrong choices fail',
          'Show how to structure a 10-mark Board CQ (Ka, Kha, Ga, Gha)',
          'Solve dot vs cross product math problems step by step',
          'Create quick last-night revision notes for key formulas',
          'Build a 7-day 2hr/day study plan for my class syllabus',
        ];

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError(t('ছবির আকার ৫ MB-এর কম হতে হবে।', 'Image must be under 5 MB.'));
      return;
    }
    setError(null);
    setImageMimeType(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const [lastFailedPayload, setLastFailedPayload] = useState<{
    history: AiChatMessage[];
    imageData?: string | null;
    imageMime?: string;
  } | null>(null);

  const runChatRequest = async (
    historyToSend: AiChatMessage[],
    imgData?: string | null,
    imgMime?: string
  ) => {
    setSending(true);
    setError(null);
    setLastFailedPayload(null);

    const streamMsgId = `m-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: streamMsgId,
        role: 'model',
        text: '',
        createdAt: new Date().toISOString(),
      },
    ]);

    try {
      await streamAiSse(
        '/api/ai/chat-stream',
        {
          messages: historyToSend.map((m) => ({ role: m.role, text: m.text })),
          subject,
          chapter: chapterInput.trim() || undefined,
          group: profile?.groupId || 'general',
          classLevel: profile?.academicYear || studentClassId || 'Class 6–12',
          mode: chatMode,
          language: lang,
          allowDeveloperBio: aiConfig.allowDeveloperBioResponses,
          customNotes: aiConfig.customSystemNotes,
          developerBioOverride: lang === 'bn' ? devProfile.shortBioBn : devProfile.shortBioEn,
          imageBase64: imgData || undefined,
          imageMimeType: imgData ? imgMime : undefined,
        },
        {
          onChunk: (_chunk, accumulated) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === streamMsgId ? { ...m, text: accumulated } : m))
            );
          },
          onDone: (fullText) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === streamMsgId ? { ...m, text: fullText } : m))
            );
          },
        }
      );
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== streamMsgId || m.text.trim().length > 0));
      setLastFailedPayload({
        history: historyToSend,
        imageData: imgData,
        imageMime: imgMime,
      });
      setError(
        err instanceof Error
          ? err.message
          : t(
              'সার্ভার বা ইন্টারনেট সংযোগ পাওয়া যায়নি। নিচে থাকা অফলাইন NCTB নোট ও সূত্র ব্যবহার করতে পারেন।',
              'Network unavailable. You can browse local NCTB study notes and formula sheets below.'
            )
      );
    } finally {
      setSending(false);
    }
  };

  const sendMessage = async (overrideText?: string) => {
    const textToSend = (overrideText ?? input).trim();
    if (!textToSend && !imageDataUrl) return;
    if (sending) return;

    const userMsg: AiChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text:
        textToSend ||
        t('এই ছবির প্রশ্নটি ধাপে ধাপে সমাধান করে দাও।', 'Please solve the question in this image step by step.'),
      imagePreview: imageDataUrl || undefined,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    const currentImage = imageDataUrl;
    const currentMime = imageMimeType;
    setImageDataUrl(null);
    await runChatRequest(nextHistory, currentImage, currentMime);
  };

  const handleSaveAiNoteToNotebook = async (title: string, content: string) => {
    if (!content.trim()) return;
    setSavedNoteMsg(null);
    const effectiveClass = studentClassId === 'all' ? 'hsc-1st' : studentClassId;
    if (!firebaseUser) {
      setSavedNoteMsg(t('নোটবুকে সেভ করতে আগে সাইন ইন করুন।', 'Sign in to save notes to your notebook.'));
      return;
    }
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        enqueueOfflineAction('note_create', {
          userId: firebaseUser.uid,
          classId: effectiveClass,
          subjectId: subject,
          noteType: 'note',
          title,
          content,
        });
      } else {
        await savePersonalNote({
          userId: firebaseUser.uid,
          classId: effectiveClass,
          subjectId: subject,
          noteType: 'note',
          title,
          content,
        });
      }
      setSavedNoteMsg(t('ডিজিটাল লাইব্রেরির ব্যক্তিগত নোটবুকে সংরক্ষিত হয়েছে।', 'Saved to your Library personal notes!'));
    } catch {
      setSavedNoteMsg(t('নোট সংরক্ষণে সমস্যা হয়েছে।', 'Could not save note.'));
    }
  };

  const handleReportWrongAiAnswer = async (msg: AiChatMessage) => {
    if (!firebaseUser) {
      setSavedNoteMsg(
        t('ভুল উত্তর রিপোর্ট করতে অনুগ্রহ করে সাইন ইন করুন।', 'Please sign in to report an inaccurate AI answer.')
      );
      return;
    }
    if (reportedMessageIds[msg.id] || reportingMsgId === msg.id) return;
    setReportingMsgId(msg.id);
    setSavedNoteMsg(null);
    try {
      await createSupportTicket({
        userId: firebaseUser.uid,
        userName: profile?.fullName || firebaseUser.email || 'Student',
        userEmail: firebaseUser.email || '',
        category: 'content',
        subject: `[AI Answer Report] ${subject}${chapterInput.trim() ? ` · ${chapterInput.trim()}` : ''}`.slice(0, 180),
        message: [
          `Class: ${profile?.academicYear || studentClassId} (${profile?.groupId || 'general'})`,
          `Subject: ${subject}`,
          chapterInput.trim() ? `Chapter: ${chapterInput.trim()}` : '',
          `AI Reply Excerpt:\n${msg.text.slice(0, 2200)}`,
        ]
          .filter(Boolean)
          .join('\n'),
      });
      setReportedMessageIds((prev) => ({ ...prev, [msg.id]: true }));
      setSavedNoteMsg(
        t('ধন্যবাদ! ভুল AI উত্তরের রিপোর্টটি রিভিউয়ের জন্য অ্যাডমিন সাপোর্টে পাঠানো হয়েছে।', 'Reported! Our academic team will review this AI response.')
      );
    } catch {
      setSavedNoteMsg(t('রিপোর্ট পাঠাতে সমস্যা হয়েছে।', 'Could not submit AI error report.'));
    } finally {
      setReportingMsgId(null);
    }
  };

  const handleGenerateGuide = async (mode: 'summary' | 'revision_notes' | 'study_plan') => {
    setGuideLoading(true);
    setGuideError(null);
    setGuideResult('');
    try {
      const data = await postAiJson<{ guide?: string }>('/api/ai/study-guide', {
        subject,
        chapter: chapterInput.trim(),
        classLevel: profile?.academicYear || studentClassId || 'Class 6–12',
        mode,
        days: planDays,
        dailyHours: planHours,
        language: lang,
      });
      setGuideResult(data.guide || '');
    } catch (err) {
      setGuideError(
        err instanceof Error
          ? err.message
          : t(
              'সার্ভার সংযোগ পাওয়া যায়নি। অনুগ্রহ করে লোকাল ফর্মুলা ও রিভিশন নোট ব্যবহার করুন।',
              'Could not connect to AI server. Please use our local NCTB notes fallback.'
            )
      );
    } finally {
      setGuideLoading(false);
    }
  };

  const handleRunWeaknessAnalysis = async () => {
    setWeaknessLoading(true);
    setWeaknessError(null);
    try {
      let subjectStats: Array<{ subjectId: string; accuracyPct: number; attempted: number }> = [];
      let recentMistakes: string[] = [];
      if (firebaseUser) {
        const [prog, sess] = await Promise.all([
          fetchSubjectProgress(firebaseUser.uid).catch(() => []),
          fetchPracticeSessions(firebaseUser.uid).catch(() => []),
        ]);
        subjectStats = prog.map((p) => ({
          subjectId: p.subjectId,
          attempted: p.totalAttempted,
          accuracyPct: p.totalAttempted > 0 ? Math.round((p.totalCorrect / p.totalAttempted) * 100) : 0,
        }));
        recentMistakes = sess.slice(0, 6).map(
          (s) => `${s.subjectId}: ${s.correctCount}/${s.totalQuestions} (${s.wrongQuestionIds.length} wrong)`
        );
      }

      const data = await postAiJson<WeaknessReport>('/api/ai/weakness-analysis', {
        classLevel: profile?.academicYear || studentClassId || 'Class 6–12',
        group: profile?.groupId || 'general',
        subjectStats,
        recentMistakes,
        language: lang,
      });
      setWeaknessReport(data);
    } catch (err) {
      setWeaknessError(
        err instanceof Error
          ? err.message
          : t('দুর্বলতা বিশ্লেষণ তৈরি করা যায়নি।', 'Could not generate weakness analysis.')
      );
    } finally {
      setWeaknessLoading(false);
    }
  };

  return (
    <StudentLayout
      title={lang === 'bn' ? aiConfig.assistantTitleBn : aiConfig.assistantTitleEn}
      subtitle={t(
        `Class 6–12 লাইভ স্ট্রিমিং সমাধান ও নোট মেকার · নির্মাতা: ${devProfile.developerName}`,
        `Live streaming Class 6–12 explanations, solver & notes · Created by ${devProfile.developerName}`
      )}
    >
      <div className="space-y-4">
        {!aiConfig.enabled && (
          <div className="rounded-xl border border-amber-500/35 bg-amber-50 dark:bg-amber-900/20 p-4 text-xs text-amber-900 dark:text-amber-200">
            {t(
              'অ্যাডমিন সাময়িকভাবে AI চ্যাট সীমিত রেখেছেন। আপনি নিচের অফলাইন NCTB নোট ও লাইব্রেরি ব্যবহার করতে পারেন।',
              'AI Assistant is temporarily paused by Admin. You can browse local NCTB notes and Library.'
            )}
          </div>
        )}
        {aiReady === false && (
          <div className="rounded-xl border border-amber-500/35 bg-amber-50 dark:bg-amber-900/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="font-semibold">
                  {t('লাইভ AI সার্ভিস এখন সক্রিয় নয় (অফলাইন বা সার্ভার কী কনফিগার করা নেই)', 'Live AI Service Unavailable (Offline or Server Key Not Configured)')}
                </p>
                <p className="opacity-90">
                  {t(
                    'আমরা কখনোই ভুয়া AI উত্তর দেখাই না। আপনি সম্পূর্ণ ফ্রিতে আমাদের অফলাইন NCTB নোট, সূত্র সংকলন ও ডিজিটাল লাইব্রেরি পড়তে পারেন।',
                    'We never fake AI responses. You can browse verified local NCTB lessons & formula sheets right now.'
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowLocalNotes((prev) => !prev)}
              className="px-3.5 py-2 rounded-lg bg-amber-700 text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              {showLocalNotes
                ? t('অফলাইন নোট বন্ধ করুন', 'Hide Local Notes')
                : t('অফলাইন NCTB নোট খুলুন', 'Open Local Notes Fallback')}
            </button>
          </div>
        )}

        {/* Mode Tabs & Subject Context */}
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${
                activeTab === 'chat'
                  ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('টিউটর ও নোট মেকার', 'Tutor & Note Maker')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('notes')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${
                activeTab === 'notes'
                  ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
              }`}
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('সারসংক্ষেপ ও নোট', 'Summary & Notes')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('plan')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${
                activeTab === 'plan'
                  ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('স্টাডি প্ল্যানার', 'Study Plan')}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('weakness')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${
                activeTab === 'weakness'
                  ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('দুর্বলতা বিশ্লেষণ', 'Weakness Analyzer')}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {aiReady === true && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>{t('ফ্রি লাইভ AI সক্রিয়', 'Live AI Ready')}</span>
              </span>
            )}
            <select
              id="ai-subject-select"
              aria-label={t('বিষয় নির্বাচন', 'Select subject')}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs sm:text-sm max-w-[240px]"
            >
              {dynamicSubjectOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <Link
              to="/custom-exam?mode=ai"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#203A32]/25 dark:border-[#D8B878]/35 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:bg-[#203A32]/5 dark:hover:bg-[#D8B878]/10 whitespace-nowrap"
            >
              <span>{t('AI কুইজ', 'AI Quiz')}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>

            {activeTab === 'chat' && messages.length > 0 && (
              <button
                type="button"
                onClick={() => setMessages([])}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium hover:bg-black/5 dark:hover:bg-white/5"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('নতুন চ্যাট', 'Reset')}</span>
              </button>
            )}
          </div>
        </div>

        {savedNoteMsg && (
          <div role="status" className="rounded-lg border border-emerald-700/25 bg-emerald-700/10 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{savedNoteMsg}</span>
          </div>
        )}

        {/* Local NCTB Study Notes Fallback Drawer */}
        {showLocalNotes && (
          <section className="rounded-xl border border-[#203A32]/20 dark:border-[#D8B878]/25 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                <h2 className="font-display text-sm sm:text-base font-bold">
                  {t('লোকাল NCTB পাঠ ও সূত্র সংকলন (অফলাইন রেডি)', 'Local NCTB Lessons & Formula Fallback (Offline Ready)')}
                </h2>
              </div>
              <Link to="/library" className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline">
                {t('পূর্ণ লাইব্রেরি খুলুন', 'Open Full Library')}
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {HSC_LESSONS_PACK.slice(0, 4).map((l) => (
                <div key={l.id} className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 space-y-1.5">
                  <p className="font-semibold text-sm">{lang === 'bn' ? l.titleBn : l.titleEn}</p>
                  <p className="text-xs text-[#202824]/75 dark:text-[#F2EFE9]/75 line-clamp-3 whitespace-pre-line">
                    {l.keyPoints.join(' • ')}
                  </p>
                </div>
              ))}
              {HSC_RESOURCES_PACK.slice(0, 2).map((r) => (
                <div key={r.id} className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 space-y-1.5">
                  <p className="font-semibold text-sm">{lang === 'bn' ? r.titleBn : r.titleEn}</p>
                  <p className="text-xs text-[#202824]/75 dark:text-[#F2EFE9]/75 line-clamp-2">{r.summary}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'chat' ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] px-4 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[200px]">
                <label htmlFor="ai-chat-chapter" className="font-medium text-[#202824]/75 dark:text-[#F2EFE9]/75 shrink-0">
                  {t('অধ্যায়:', 'Chapter:')}
                </label>
                <input
                  id="ai-chat-chapter"
                  type="text"
                  value={chapterInput}
                  onChange={(e) => setChapterInput(e.target.value)}
                  placeholder={t('ঐচ্ছিক অধ্যায় (যেমন: ভেক্টর)', 'Optional chapter (e.g., Vector)')}
                  className="flex-1 max-w-[240px] px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
                />
              </div>
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                <button
                  type="button"
                  onClick={() => setChatMode('tutor')}
                  className={`px-3 py-1 rounded-md font-semibold ${
                    chatMode === 'tutor'
                      ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                      : ''
                  }`}
                >
                  {t('ধাপে ধাপে টিউটর', 'Step-by-Step Tutor')}
                </button>
                <button
                  type="button"
                  onClick={() => setChatMode('note_maker')}
                  className={`px-3 py-1 rounded-md font-semibold ${
                    chatMode === 'note_maker'
                      ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                      : ''
                  }`}
                >
                  {t('স্মার্ট নোট মেকার', 'AI Note Maker')}
                </button>
              </div>
            </div>

            {/* Conversation Area */}
            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 sm:p-6 min-h-[380px] max-h-[560px] overflow-y-auto space-y-4">
              {messages.length === 0 ? (
                <div className="py-8 space-y-6 text-center max-w-xl mx-auto">
                  <div className="space-y-2">
                    <Sparkles className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                    <h2 className="font-display text-lg font-bold">
                      {t('Class 6–12 যেকোনো সমস্যা বা কনসেপ্ট জিজ্ঞাসা করুন', 'Ask any Class 6–12 concept, math, or board question')}
                    </h2>
                    <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                      {t(
                        'লাইভ স্ট্রিমিং AI টিউটরের কাছে প্রশ্ন লিখুন বা বইয়ের ছবি তুলে পাঠান — সম্পূর্ণ ফ্রিতে সীমাহীন সহায়তা।',
                        'Upload a textbook/notebook photo or type your question — live streaming answers 100% free.'
                      )}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                    {quickPrompts.map((promptText) => (
                      <button
                        key={promptText}
                        type="button"
                        onClick={() => sendMessage(promptText)}
                        className="p-3 rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0] dark:bg-[#101714] hover:border-[#203A32]/40 dark:hover:border-[#D8B878]/50 text-xs leading-relaxed transition-colors"
                      >
                        {promptText}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed space-y-2 ${
                        m.role === 'user'
                          ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                          : 'bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10'
                      }`}
                    >
                      {m.imagePreview && (
                        <img
                          src={m.imagePreview}
                          alt={t('আপলোডকৃত প্রশ্ন', 'Uploaded question')}
                          className="max-h-48 rounded-lg border border-white/20 object-contain"
                        />
                      )}
                      {m.role === 'model' ? (
                        <>
                          {m.text ? (
                            <FormattedMathText text={m.text} enableSpeech />
                          ) : (
                            <span className="inline-flex items-center gap-2 text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#203A32] dark:text-[#D8B878]" />
                              {t('উত্তর স্ট্রিম হচ্ছে...', 'Streaming answer...')}
                            </span>
                          )}
                          {m.text && (
                            <div className="pt-1.5 border-t border-[#202824]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                              <button
                                type="button"
                                disabled={Boolean(reportedMessageIds[m.id]) || reportingMsgId === m.id}
                                onClick={() => void handleReportWrongAiAnswer(m)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#202824]/65 dark:text-[#F2EFE9]/65 hover:text-amber-700 dark:hover:text-amber-300 disabled:opacity-60"
                              >
                                <Flag className="w-3 h-3" aria-hidden="true" />
                                <span>
                                  {reportedMessageIds[m.id]
                                    ? t('রিপোর্ট করা হয়েছে', 'Reported')
                                    : t('ভুল উত্তর রিপোর্ট', 'Report Wrong Answer')}
                                </span>
                              </button>
                              {firebaseUser && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleSaveAiNoteToNotebook(
                                      `${subject} — AI Note`,
                                      m.text
                                    )
                                  }
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                                >
                                  <Save className="w-3 h-3" aria-hidden="true" />
                                  <span>{t('নোটবুকে সেভ করুন', 'Save to Notes')}</span>
                                </button>
                              )}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="whitespace-pre-wrap">{m.text}</div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {error && (
              <div className="p-3.5 rounded-lg border border-red-600/25 bg-red-600/10 text-xs text-red-700 dark:text-red-300 flex flex-wrap items-center justify-between gap-2">
                <span>{error}</span>
                {lastFailedPayload && (
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() =>
                      void runChatRequest(
                        lastFailedPayload.history,
                        lastFailedPayload.imageData,
                        lastFailedPayload.imageMime
                      )
                    }
                    className="px-3 py-1.5 rounded-md bg-red-700 text-white font-semibold whitespace-nowrap shrink-0"
                  >
                    {t('আবার চেষ্টা করুন', 'Retry')}
                  </button>
                )}
              </div>
            )}

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage();
              }}
              className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-3.5 space-y-3"
            >
              {imageDataUrl && (
                <div className="relative inline-block">
                  <img
                    src={imageDataUrl}
                    alt={t('প্রিভিউ', 'Upload preview')}
                    className="h-24 rounded-lg border border-[#202824]/15 dark:border-white/15 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImageDataUrl(null)}
                    aria-label={t('ছবি সরান', 'Remove image')}
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#202824] text-white flex items-center justify-center"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex items-end gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title={t('প্রশ্নের ছবি আপলোড করুন', 'Upload question photo')}
                  aria-label={t('প্রশ্নের ছবি আপলোড করুন', 'Upload question photo')}
                  className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#202824]/15 dark:border-white/15 hover:bg-[#F7F5F0] dark:hover:bg-white/5 shrink-0"
                >
                  <Camera className="w-4 h-4" />
                </button>

                <textarea
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void sendMessage();
                    }
                  }}
                  placeholder={t(
                    'এখানে প্রশ্ন লিখুন বা ছবি সংযুক্ত করুন (যেমন: v² = u² + 2as কীভাবে প্রমাণ করে?)...',
                    'Type your Class 6–12 question or attach an image (Shift+Enter for new line)...'
                  )}
                  className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm resize-none"
                />

                <button
                  type="submit"
                  disabled={sending || !aiConfig.enabled || (!input.trim() && !imageDataUrl)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 h-11 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold disabled:opacity-50 shrink-0"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">{t('পাঠান', 'Send')}</span>
                </button>
              </div>
            </form>
          </>
        ) : activeTab === 'weakness' ? (
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold">
                  {t('AI দুর্বলতা বিশ্লেষণ ও কর্মপরিকল্পনা', 'AI Weakness Analyzer & Action Plan')}
                </h2>
                <p className="text-xs sm:text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {t(
                    'আপনার বিগত MCQ ও পরীক্ষার সঠিকতার উপর ভিত্তি করে দুর্বল টপিক ও সমাধানের রোডম্যাপ তৈরি করে।',
                    'Analyzes your accuracy history across subjects to pinpoint weak topics and daily actions.'
                  )}
                </p>
              </div>
              <button
                type="button"
                disabled={weaknessLoading}
                onClick={handleRunWeaknessAnalysis}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[42px] disabled:opacity-50"
              >
                {weaknessLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <TrendingUp className="w-4 h-4" />}
                <span>{weaknessLoading ? t('বিশ্লেষণ হচ্ছে...', 'Analyzing...') : t('বিশ্লেষণ শুরু করুন', 'Analyze My Performance')}</span>
              </button>
            </div>

            {weaknessError && (
              <div className="p-3.5 rounded-lg border border-red-600/25 bg-red-600/10 text-xs text-red-700 dark:text-red-300">
                {weaknessError}
              </div>
            )}

            {weaknessReport && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                      {t('সার্বিক মূল্যায়ন', 'Performance Summary')}
                    </span>
                    <span className="font-mono text-xs px-2.5 py-1 rounded bg-[#203A32]/10 dark:bg-[#D8B878]/15 text-[#203A32] dark:text-[#D8B878]">
                      {t(`দৈনিক প্রস্তাবিত সময়: ${weaknessReport.recommendedDailyMinutes} মিনিট`, `Recommended: ${weaknessReport.recommendedDailyMinutes} min/day`)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed">{weaknessReport.summary}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-amber-600/25 bg-amber-600/5 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      {t('অগ্রাধিকারযোগ্য দুর্বল টপিক', 'Priority Weak Topics')}
                    </h3>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      {weaknessReport.weakTopics.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-4 rounded-xl border border-emerald-700/25 bg-emerald-700/5 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                      {t('শক্তিশালী দিক', 'Strong Areas')}
                    </h3>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      {weaknessReport.strongAreas.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0] dark:bg-[#101714] space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#203A32] dark:text-[#D8B878]">
                    {t('পরবর্তী করণীয় কর্মপরিকল্পনা', 'Recommended Action Plan')}
                  </h3>
                  <ol className="list-decimal list-inside text-sm space-y-1.5">
                    {weaknessReport.actionPlan.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </section>
        ) : (
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#315B4D] dark:text-[#D8B878] mb-1.5">
                  {t('অধ্যায় বা টপিকের নাম (ঐচ্ছিক)', 'Chapter or Topic Focus (Optional)')}
                </label>
                <input
                  type="text"
                  value={chapterInput}
                  onChange={(e) => setChapterInput(e.target.value)}
                  placeholder={t('যেমন: ভেক্টর, জৈব রসায়ন, সংখ্যা পদ্ধতি...', 'e.g., Vector, Organic Chemistry, Boolean Algebra...')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                />
              </div>

              {activeTab === 'notes' ? (
                <div>
                  <label className="block text-xs font-semibold text-[#315B4D] dark:text-[#D8B878] mb-1.5">
                    {t('নোটের ধরন', 'Note Format')}
                  </label>
                  <select
                    value={noteType}
                    onChange={(e) => setNoteType(e.target.value as 'summary' | 'revision_notes')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  >
                    <option value="summary">{t('সম্পূর্ণ অধ্যায় সারসংক্ষেপ', 'Structured Chapter Summary')}</option>
                    <option value="revision_notes">{t('দ্রুত রিভিশন ও সূত্র নোট', 'Last-Night Revision & Formula Notes')}</option>
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#315B4D] dark:text-[#D8B878] mb-1.5">
                      {t('দিনের সংখ্যা', 'Plan Days')}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={planDays}
                      onChange={(e) => setPlanDays(Math.max(1, Math.min(30, Number(e.target.value) || 7)))}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#315B4D] dark:text-[#D8B878] mb-1.5">
                      {t('দৈনিক সময় (ঘণ্টা)', 'Hours / Day')}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={planHours}
                      onChange={(e) => setPlanHours(Math.max(1, Math.min(12, Number(e.target.value) || 2)))}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={guideLoading}
                onClick={() => void handleGenerateGuide(activeTab === 'plan' ? 'study_plan' : noteType)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[42px] disabled:opacity-50"
              >
                {guideLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>
                  {activeTab === 'plan'
                    ? t('স্টাডি প্ল্যান তৈরি করুন', 'Generate Study Plan')
                    : t('নোট তৈরি করুন', 'Generate Notes')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowLocalNotes(true)}
                className="px-4 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
              >
                {t('অফলাইন নোট ও সূত্র দেখুন', 'View Offline NCTB Notes')}
              </button>
            </div>

            {guideError && (
              <div className="p-3.5 rounded-lg border border-red-600/25 bg-red-600/10 text-xs text-red-700 dark:text-red-300">
                {guideError}
              </div>
            )}

            {guideResult && (
              <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0] dark:bg-[#101714] p-5 space-y-3">
                <FormattedMathText text={guideResult} enableSpeech />
                {firebaseUser && (
                  <div className="pt-2 border-t border-[#202824]/10 dark:border-white/10 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        void handleSaveAiNoteToNotebook(
                          `${subject}${chapterInput.trim() ? ` — ${chapterInput.trim()}` : ''}`,
                          guideResult
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('ব্যক্তিগত নোটবুকে সেভ করুন', 'Save to My Notes')}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </StudentLayout>
  );
}
