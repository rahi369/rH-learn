import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  GraduationCap,
  Play,
  RotateCcw,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { FormattedMathText } from '../../components/FormattedMathText';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  ADMISSION_QUESTIONS_BANK,
  ADMISSION_TRACK_META,
  AdmissionTrack,
} from '../../data/hsc2/admissionQuestionBank';

interface AdmissionProgressState {
  totalAttempted: number;
  totalCorrect: number;
  mocksCompleted: number;
  bestScorePercent: number;
  byTrack: Record<AdmissionTrack, { attempted: number; correct: number; mocks: number }>;
  answeredCorrectIds: string[];
}

const DEFAULT_PROGRESS: AdmissionProgressState = {
  totalAttempted: 0,
  totalCorrect: 0,
  mocksCompleted: 0,
  bestScorePercent: 0,
  byTrack: {
    engineering: { attempted: 0, correct: 0, mocks: 0 },
    public_university: { attempted: 0, correct: 0, mocks: 0 },
    gst: { attempted: 0, correct: 0, mocks: 0 },
  },
  answeredCorrectIds: [],
};

function storageKey(uid?: string) {
  return `rh_admission_progress_v1_${uid || 'guest'}`;
}

function loadProgress(uid?: string): AdmissionProgressState {
  try {
    const raw = localStorage.getItem(storageKey(uid));
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<AdmissionProgressState>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      byTrack: {
        engineering: parsed.byTrack?.engineering || DEFAULT_PROGRESS.byTrack.engineering,
        public_university: parsed.byTrack?.public_university || DEFAULT_PROGRESS.byTrack.public_university,
        gst: parsed.byTrack?.gst || DEFAULT_PROGRESS.byTrack.gst,
      },
      answeredCorrectIds: Array.isArray(parsed.answeredCorrectIds) ? parsed.answeredCorrectIds : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function AdmissionPrepPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser } = useAuth();

  const [track, setTrack] = useState<AdmissionTrack>('engineering');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [mode, setMode] = useState<'practice' | 'mock'>('practice');
  const [mockStarted, setMockStarted] = useState(false);
  const [mockSubmitted, setMockSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [progress, setProgress] = useState<AdmissionProgressState>(() =>
    loadProgress(firebaseUser?.uid)
  );

  useEffect(() => {
    setProgress(loadProgress(firebaseUser?.uid));
  }, [firebaseUser?.uid]);

  const saveProgress = (next: AdmissionProgressState) => {
    setProgress(next);
    try {
      localStorage.setItem(storageKey(firebaseUser?.uid), JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const trackQuestions = useMemo(
    () => ADMISSION_QUESTIONS_BANK.filter((q) => q.track.includes(track)),
    [track]
  );

  const subjectOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const q of trackQuestions) {
      map.set(q.subjectEn, lang === 'bn' ? q.subjectBn : q.subjectEn);
    }
    return Array.from(map.entries());
  }, [trackQuestions, lang]);

  useEffect(() => {
    if (selectedSubject !== 'all' && !subjectOptions.some(([k]) => k === selectedSubject)) {
      setSelectedSubject('all');
    }
  }, [selectedSubject, subjectOptions]);

  const filteredQuestions = useMemo(
    () =>
      trackQuestions.filter(
        (q) => selectedSubject === 'all' || q.subjectEn === selectedSubject
      ),
    [trackQuestions, selectedSubject]
  );

  useEffect(() => {
    if (mode !== 'mock' || !mockStarted || mockSubmitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          finishMock();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, mockStarted, mockSubmitted]);

  const trackMeta = ADMISSION_TRACK_META[track];

  const startMockTest = () => {
    setAnswers({});
    setMockSubmitted(false);
    setMockStarted(true);
    setMode('mock');
    setSecondsLeft(Math.max(120, filteredQuestions.length * 60));
  };

  const evaluateMock = () => {
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    for (const q of filteredQuestions) {
      const chosen = answers[q.id];
      if (chosen === undefined) unanswered += 1;
      else if (chosen === q.correctIndex) correct += 1;
      else wrong += 1;
    }
    const netScore = Math.max(0, correct - wrong * trackMeta.negativePerWrong);
    const total = filteredQuestions.length || 1;
    const percent = Math.round((netScore / total) * 100);
    return { correct, wrong, unanswered, netScore: Number(netScore.toFixed(2)), total, percent };
  };

  const finishMock = () => {
    setMockSubmitted(true);
    const stats = evaluateMock();
    const solvedSet = new Set(progress.answeredCorrectIds);
    for (const q of filteredQuestions) {
      if (answers[q.id] === q.correctIndex) solvedSet.add(q.id);
    }
    const nextTrack = {
      attempted: progress.byTrack[track].attempted + (stats.correct + stats.wrong),
      correct: progress.byTrack[track].correct + stats.correct,
      mocks: progress.byTrack[track].mocks + 1,
    };
    saveProgress({
      totalAttempted: progress.totalAttempted + (stats.correct + stats.wrong),
      totalCorrect: progress.totalCorrect + stats.correct,
      mocksCompleted: progress.mocksCompleted + 1,
      bestScorePercent: Math.max(progress.bestScorePercent, stats.percent),
      byTrack: { ...progress.byTrack, [track]: nextTrack },
      answeredCorrectIds: Array.from(solvedSet),
    });
  };

  const handleSelectOption = (qId: string, optIdx: number, correctIdx: number) => {
    if (mode === 'practice') {
      if (answers[qId] !== undefined) return;
      const isRight = optIdx === correctIdx;
      const solvedSet = new Set(progress.answeredCorrectIds);
      if (isRight) solvedSet.add(qId);
      const nextTrack = {
        ...progress.byTrack[track],
        attempted: progress.byTrack[track].attempted + 1,
        correct: progress.byTrack[track].correct + (isRight ? 1 : 0),
      };
      saveProgress({
        ...progress,
        totalAttempted: progress.totalAttempted + 1,
        totalCorrect: progress.totalCorrect + (isRight ? 1 : 0),
        byTrack: { ...progress.byTrack, [track]: nextTrack },
        answeredCorrectIds: Array.from(solvedSet),
      });
    } else if (mockSubmitted) {
      return;
    }
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const overallAccuracy =
    progress.totalAttempted > 0
      ? Math.round((progress.totalCorrect / progress.totalAttempted) * 100)
      : 0;
  const mockResult = mockSubmitted ? evaluateMock() : null;

  return (
    <StudentLayout
      title={t('বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি হাব', 'University Admission Prep Hub')}
      subtitle={t(
        'ইঞ্জিনিয়ারিং, পাবলিক বিশ্ববিদ্যালয় ও GST গুচ্ছ ভর্তি প্রস্তুতির আলাদা অনুশীলন ও মক টেস্ট',
        'Dedicated Engineering, Public University & GST practice banks and timed mock tests'
      )}
    >
      <div className="space-y-6">
        {/* Non-affiliation disclosure */}
        <div className="rounded-xl border border-amber-700/25 bg-amber-500/10 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#202824] dark:text-[#F2EFE9]">
          <AlertCircle className="w-4 h-4 text-amber-700 dark:text-[#D8B878] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            {t(
              'স্বচ্ছতা নোট: RH Learn কোনো বিশ্ববিদ্যালয় বা ভর্তি পরীক্ষার কর্তৃপক্ষের সাথে আনুষ্ঠানিকভাবে সংযুক্ত নয়। এখানে HSC সিলেবাসভিত্তিক যাচাইকৃত অনুশীলন প্রশ্ন সংকলিত হয়েছে।',
              'Disclosure: RH Learn is not officially affiliated with any university or admission committee. Questions below are HSC-syllabus analytical practice items.'
            )}
          </p>
        </div>

        {/* Admission Progress Overview */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4">
            <p className="text-[11px] font-semibold text-[#315B4D] dark:text-[#D8B878] flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" aria-hidden="true" />
              {t('মোট সমাধান', 'Total Attempted')}
            </p>
            <p className="font-display text-2xl font-bold mt-1 tabular-nums">{progress.totalAttempted}</p>
          </div>
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4">
            <p className="text-[11px] font-semibold text-[#315B4D] dark:text-[#D8B878] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              {t('সঠিকতার হার', 'Accuracy')}
            </p>
            <p className="font-display text-2xl font-bold mt-1 tabular-nums">{overallAccuracy}%</p>
          </div>
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4">
            <p className="text-[11px] font-semibold text-[#315B4D] dark:text-[#D8B878] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {t('মক টেস্ট সম্পন্ন', 'Mocks Completed')}
            </p>
            <p className="font-display text-2xl font-bold mt-1 tabular-nums">{progress.mocksCompleted}</p>
          </div>
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4">
            <p className="text-[11px] font-semibold text-[#315B4D] dark:text-[#D8B878] flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              {t('সেরা মক স্কোর', 'Best Mock Score')}
            </p>
            <p className="font-display text-2xl font-bold mt-1 tabular-nums">{progress.bestScorePercent}%</p>
          </div>
        </section>

        {/* Track Switcher & Controls */}
        <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#203A32] dark:text-[#D8B878] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t('HSC ড্যাশবোর্ডে ফিরুন', 'Back to HSC Dashboard')}</span>
            </Link>

            <div className="inline-flex items-center p-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => {
                  setMode('practice');
                  setMockStarted(false);
                  setMockSubmitted(false);
                  setAnswers({});
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  mode === 'practice'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                }`}
              >
                {t('অনুশীলন মোড', 'Practice Mode')}
              </button>
              <button
                type="button"
                onClick={startMockTest}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  mode === 'mock'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                }`}
              >
                <Play className="w-3 h-3" aria-hidden="true" />
                <span>{t('টাইমড মক টেস্ট', 'Timed Mock Test')}</span>
              </button>
            </div>
          </div>

          {/* 3 Track Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(['engineering', 'public_university', 'gst'] as AdmissionTrack[]).map((trKey) => {
              const meta = ADMISSION_TRACK_META[trKey];
              const isSelected = track === trKey;
              const tProg = progress.byTrack[trKey];
              return (
                <button
                  key={trKey}
                  type="button"
                  onClick={() => {
                    setTrack(trKey);
                    setMode('practice');
                    setMockStarted(false);
                    setMockSubmitted(false);
                    setAnswers({});
                  }}
                  className={`text-left p-4 rounded-xl border transition-colors space-y-1.5 ${
                    isSelected
                      ? 'border-[#203A32] bg-[#203A32]/5 dark:border-[#D8B878] dark:bg-[#D8B878]/10'
                      : 'border-[#202824]/10 dark:border-white/10 hover:border-[#203A32]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <GraduationCap className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                    <span className="text-[10px] font-mono text-[#202824]/60 dark:text-[#F2EFE9]/60">
                      -{meta.negativePerWrong} {t('নেগেটিভ', 'neg')}
                    </span>
                  </div>
                  <p className="font-display text-sm font-bold">{lang === 'bn' ? meta.titleBn : meta.titleEn}</p>
                  <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">{lang === 'bn' ? meta.descBn : meta.descEn}</p>
                  <p className="text-[11px] font-mono text-[#315B4D] dark:text-[#D8B878] pt-1">
                    {t('সমাধান:', 'Solved:')} {tProg.correct}/{tProg.attempted} · {t('মক:', 'Mocks:')} {tProg.mocks}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Subject Filter + Timer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedSubject('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  selectedSubject === 'all'
                    ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                    : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10'
                }`}
              >
                {t(`সব বিষয় (${trackQuestions.length})`, `All Subjects (${trackQuestions.length})`)}
              </button>
              {subjectOptions.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedSubject(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    selectedSubject === key
                      ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                      : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {mode === 'mock' && mockStarted && (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#203A32]/25 dark:border-[#D8B878]/35 font-mono text-xs font-bold tabular-nums text-[#203A32] dark:text-[#D8B878]">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {formatTimer(secondsLeft)}
                </span>
                {!mockSubmitted ? (
                  <button
                    type="button"
                    onClick={finishMock}
                    className="px-3.5 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                  >
                    {t('মক টেস্ট জমা দিন', 'Submit Mock')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startMockTest}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('পুনরায় দিন', 'Retake')}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Mock Result Summary */}
        {mockResult && (
          <section className="rounded-xl border border-emerald-700/30 bg-emerald-700/10 p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-emerald-900 dark:text-emerald-200">
                {t('ভর্তি মক টেস্টের ফলাফল', 'Admission Mock Test Result')}
              </h2>
              <p className="text-xs sm:text-sm text-[#202824]/85 dark:text-[#F2EFE9]/85">
                {t(
                  `নিট স্কোর: ${mockResult.netScore} / ${mockResult.total} (${mockResult.percent}%) · সঠিক: ${mockResult.correct} · ভুল: ${mockResult.wrong} (−${(mockResult.wrong * trackMeta.negativePerWrong).toFixed(2)}) · উত্তরহীন: ${mockResult.unanswered}`,
                  `Net Score: ${mockResult.netScore} / ${mockResult.total} (${mockResult.percent}%) · Correct: ${mockResult.correct} · Wrong: ${mockResult.wrong} (−${(mockResult.wrong * trackMeta.negativePerWrong).toFixed(2)}) · Unanswered: ${mockResult.unanswered}`
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={startMockTest}
              className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
            >
              {t('নতুন মক টেস্ট', 'New Mock Test')}
            </button>
          </section>
        )}

        {/* Questions List */}
        <div className="space-y-4">
          {filteredQuestions.map((q, idx) => {
            const chosen = answers[q.id];
            const showFeedback = mode === 'practice' ? chosen !== undefined : mockSubmitted;
            return (
              <article
                key={q.id}
                className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#315B4D] dark:text-[#D8B878]">
                  <span>
                    #{idx + 1} · {lang === 'bn' ? q.subjectBn : q.subjectEn} · {lang === 'bn' ? q.topicBn : q.topicEn}
                  </span>
                  <span className="uppercase">{q.difficulty}</span>
                </div>

                <div className="text-sm sm:text-base font-semibold leading-relaxed">
                  <FormattedMathText text={q.questionText} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isRight = optIdx === q.correctIndex;
                    let cls =
                      'border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0]/60 dark:bg-[#101714]/60 hover:border-[#203A32]/50';
                    if (showFeedback) {
                      if (isRight) cls = 'border-emerald-700 bg-emerald-700/10 font-semibold';
                      else if (isSelected && !isRight) cls = 'border-red-700 bg-red-700/10';
                    } else if (isSelected) {
                      cls = 'border-[#203A32] bg-[#203A32]/10 dark:border-[#D8B878] dark:bg-[#D8B878]/15 font-semibold';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={showFeedback}
                        onClick={() => handleSelectOption(q.id, optIdx, q.correctIndex)}
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${cls}`}
                      >
                        <span>
                          <span className="font-mono mr-1.5 opacity-70">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <FormattedMathText text={opt} />
                        </span>
                        {showFeedback && isRight && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                        )}
                        {showFeedback && isSelected && !isRight && (
                          <XCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {showFeedback && (
                  <div className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#203A32]/15 dark:border-[#D8B878]/25 text-xs sm:text-sm space-y-1">
                    <p className="font-semibold text-[#315B4D] dark:text-[#D8B878]">
                      {t('ব্যাখ্যা ও সমাধান:', 'Explanation:')}
                    </p>
                    <p className="leading-relaxed">
                      <FormattedMathText text={q.explanation} />
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Footer Reset */}
        {progress.totalAttempted > 0 && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => saveProgress(DEFAULT_PROGRESS)}
              className="text-xs font-medium text-[#202824]/60 dark:text-[#F2EFE9]/60 hover:text-red-700 dark:hover:text-red-400 underline"
            >
              {t('ভর্তি প্রস্তুতির অগ্রগতি রিসেট করুন', 'Reset admission progress')}
            </button>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
