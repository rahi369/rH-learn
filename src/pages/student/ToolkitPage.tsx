import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookCheck,
  BookOpen,
  Calculator,
  CalendarDays,
  CheckCircle2,
  Circle,
  Compass,
  Pause,
  Play,
  RotateCcw,
  Search,
  Timer,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { HSC_CHAPTERS_PACK, HSC_SUBJECTS_PACK } from '../../data/hscCurriculumPack';
import {
  ACADEMIC_GLOSSARY,
  ALL_CLASS_OPTIONS,
  SCHOOL_CHAPTERS_PACK,
  SCHOOL_SUBJECTS_PACK,
} from '../../data/schoolCurriculumPack';
import {
  academicYearToClassId,
  getExtrasState,
  isSscClass,
  logPomodoroMinutes,
  matchesStudentClassAndGroup,
  saveExtrasState,
  StudyExtrasState,
} from '../../services/studyExtrasService';

type ToolkitTab = 'focus' | 'gpa' | 'countdown' | 'solvers' | 'glossary' | 'diagrams';
type SoundMode = 'none' | 'brown' | 'rain' | 'calm';

const GRADE_OPTIONS = [
  { label: 'A+ (80–100 · 5.0)', value: 5.0 },
  { label: 'A (70–79 · 4.0)', value: 4.0 },
  { label: 'A- (60–69 · 3.5)', value: 3.5 },
  { label: 'B (50–59 · 3.0)', value: 3.0 },
  { label: 'C (40–49 · 2.0)', value: 2.0 },
  { label: 'D (33–39 · 1.0)', value: 1.0 },
  { label: 'F (0–32 · 0.0)', value: 0.0 },
];

export function ToolkitPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<ToolkitTab>('focus');
  const [extras, setExtras] = useState<StudyExtrasState>(() => getExtrasState(firebaseUser?.uid));

  useEffect(() => {
    setExtras(getExtrasState(firebaseUser?.uid));
  }, [firebaseUser?.uid]);

  // 1. Pomodoro Focus Timer + Web Audio Soundscape
  const [presetMinutes, setPresetMinutes] = useState<number>(25);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [soundMode, setSoundMode] = useState<SoundMode>('none');
  const [focusMessage, setFocusMessage] = useState<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioStopRef = useRef<(() => void) | null>(null);

  const stopSoundscape = () => {
    if (audioStopRef.current) {
      audioStopRef.current();
      audioStopRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  useEffect(() => {
    stopSoundscape();
    if (soundMode === 'none' || typeof window === 'undefined') return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.08;
      masterGain.connect(ctx.destination);

      if (soundMode === 'calm') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 380;
        osc1.type = 'sine';
        osc1.frequency.value = 216;
        osc2.type = 'sine';
        osc2.frequency.value = 324;
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(masterGain);
        osc1.start();
        osc2.start();
        audioStopRef.current = () => {
          try {
            osc1.stop();
            osc2.stop();
          } catch {
            // ignore
          }
        };
      } else {
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i += 1) {
          const white = Math.random() * 2 - 1;
          if (soundMode === 'brown') {
            data[i] = (lastOut + 0.02 * white) / 1.02;
            lastOut = data[i];
            data[i] *= 2.5;
          } else {
            data[i] = white * 0.45;
          }
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = soundMode === 'rain' ? 'bandpass' : 'lowpass';
        filter.frequency.value = soundMode === 'rain' ? 1100 : 320;

        source.connect(filter);
        filter.connect(masterGain);
        source.start();
        audioStopRef.current = () => {
          try {
            source.stop();
          } catch {
            // ignore
          }
        };
      }
    } catch {
      // Ignore Web Audio restriction errors
    }

    return () => {
      stopSoundscape();
    };
  }, [soundMode]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimerRunning(false);
          const updated = logPomodoroMinutes(firebaseUser?.uid, presetMinutes);
          setExtras(updated);
          setFocusMessage(
            t(
              `অসাধারণ! ${presetMinutes} মিনিটের ফোকাস সেশন সম্পন্ন হয়েছে (+কয়েন ও স্কিল পয়েন্ট)।`,
              `Great job! ${presetMinutes}-minute focus session logged (+Coins & Skill Points).`
            )
          );
          return presetMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, presetMinutes, firebaseUser?.uid, t]);

  const selectPreset = (mins: number) => {
    setTimerRunning(false);
    setPresetMinutes(mins);
    setSecondsRemaining(mins * 60);
    setFocusMessage(null);
  };

  // 2. NCTB SSC & HSC GPA Calculator
  const defaultGpaMode: 'ssc' | 'hsc' = isSscClass(profile?.classId || academicYearToClassId(profile?.academicYear)) ? 'ssc' : 'hsc';
  const [gpaMode, setGpaMode] = useState<'ssc' | 'hsc'>(defaultGpaMode);
  const [gpBangla, setGpBangla] = useState(5.0);
  const [gpEnglish, setGpEnglish] = useState(5.0);
  const [gpIct, setGpIct] = useState(5.0);
  const [gpSscMath, setGpSscMath] = useState(5.0);
  const [gpSscBgs, setGpSscBgs] = useState(5.0);
  const [gpMain1, setGpMain1] = useState(5.0);
  const [gpMain2, setGpMain2] = useState(5.0);
  const [gpMain3, setGpMain3] = useState(4.0);
  const [gpFourth, setGpFourth] = useState(5.0);

  const gpaResult = useMemo(() => {
    const core =
      gpaMode === 'ssc'
        ? [gpBangla, gpEnglish, gpSscMath, gpIct, gpSscBgs, gpMain1, gpMain2, gpMain3]
        : [gpBangla, gpEnglish, gpIct, gpMain1, gpMain2, gpMain3];
    const hasFail = core.some((g) => g === 0);
    if (hasFail) {
      return { gpa: '0.00', bonus: 0, isGolden: false, hasFail: true };
    }
    const coreSum = core.reduce((a, b) => a + b, 0);
    const bonus = Math.max(0, gpFourth - 2.0);
    const finalGpa = Math.min(5.0, (coreSum + bonus) / core.length);
    const isGolden = core.every((g) => g === 5.0) && gpFourth === 5.0;
    return { gpa: finalGpa.toFixed(2), bonus, isGolden, hasFail: false };
  }, [gpaMode, gpBangla, gpEnglish, gpIct, gpSscMath, gpSscBgs, gpMain1, gpMain2, gpMain3, gpFourth]);

  // 3. Countdown & Class 6–12 Interactive Syllabus Checklist
  const defaultClassId = profile?.classId || academicYearToClassId(profile?.academicYear);
  const [syllabusClassFilter, setSyllabusClassFilter] = useState<string>(defaultClassId || 'all');

  useEffect(() => {
    const nextClass = profile?.classId || academicYearToClassId(profile?.academicYear);
    if (nextClass) setSyllabusClassFilter(nextClass);
  }, [profile?.classId, profile?.academicYear]);

  const allSubjectsPack = useMemo(
    () => [...SCHOOL_SUBJECTS_PACK, ...HSC_SUBJECTS_PACK],
    []
  );
  const allChaptersPack = useMemo(
    () => [...SCHOOL_CHAPTERS_PACK, ...HSC_CHAPTERS_PACK],
    []
  );

  const checklistSubjects = useMemo(() => {
    return allSubjectsPack.filter((s) =>
      matchesStudentClassAndGroup(
        s,
        syllabusClassFilter,
        syllabusClassFilter === 'all' ? 'all' : profile?.groupId || 'all',
        syllabusClassFilter === 'all'
      )
    );
  }, [allSubjectsPack, profile?.groupId, syllabusClassFilter]);

  const checklistChapters = useMemo(() => {
    const subjSet = new Set(checklistSubjects.map((s) => s.id));
    return allChaptersPack.filter((ch) => subjSet.has(ch.subjectId));
  }, [allChaptersPack, checklistSubjects]);

  const completedInView = checklistChapters.filter((ch) =>
    extras.completedChapterIds.includes(ch.id)
  ).length;
  const syllabusPct =
    checklistChapters.length > 0
      ? Math.round((completedInView / checklistChapters.length) * 100)
      : 0;

  const daysUntilExam = useMemo(() => {
    const target = new Date(extras.targetExamDate).getTime();
    if (Number.isNaN(target)) return 180;
    return Math.max(0, Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24)));
  }, [extras.targetExamDate]);

  const toggleChapterChecklist = (chapterId: string) => {
    const exists = extras.completedChapterIds.includes(chapterId);
    const nextIds = exists
      ? extras.completedChapterIds.filter((id) => id !== chapterId)
      : [...extras.completedChapterIds, chapterId];
    const nextState: StudyExtrasState = {
      ...extras,
      completedChapterIds: nextIds,
      studyCoins: exists ? extras.studyCoins : extras.studyCoins + 8,
      skillPoints: exists ? extras.skillPoints : extras.skillPoints + 15,
    };
    saveExtrasState(firebaseUser?.uid, nextState);
    setExtras(nextState);
  };

  // 4. Science & ICT Quick Solvers
  const [baseInput, setBaseInput] = useState('42');
  const [baseFrom, setBaseFrom] = useState<2 | 8 | 10 | 16>(10);
  const baseResults = useMemo(() => {
    const parsed = parseInt(baseInput.trim(), baseFrom);
    if (Number.isNaN(parsed) || parsed < 0) return null;
    return {
      dec: parsed.toString(10),
      bin: parsed.toString(2),
      oct: parsed.toString(8),
      hex: parsed.toString(16).toUpperCase(),
    };
  }, [baseInput, baseFrom]);

  const [qa, setQa] = useState(1);
  const [qb, setQb] = useState(-5);
  const [qc, setQc] = useState(6);
  const quadResult = useMemo(() => {
    if (qa === 0) return t('a এর মান ০ হতে পারবে না।', 'Coefficient a cannot be zero.');
    const disc = qb * qb - 4 * qa * qc;
    if (disc >= 0) {
      const r1 = ((-qb + Math.sqrt(disc)) / (2 * qa)).toFixed(4);
      const r2 = ((-qb - Math.sqrt(disc)) / (2 * qa)).toFixed(4);
      return `Δ = ${disc.toFixed(2)} · x₁ = ${r1}, x₂ = ${r2}`;
    }
    const real = (-qb / (2 * qa)).toFixed(3);
    const imag = (Math.sqrt(-disc) / (2 * qa)).toFixed(3);
    return `Δ = ${disc.toFixed(2)} · x = ${real} ± ${imag}i`;
  }, [qa, qb, qc, t]);

  const [chemW, setChemW] = useState(4);
  const [chemM, setChemM] = useState(40);
  const [chemV, setChemV] = useState(250);
  const chemResult = useMemo(() => {
    if (chemM <= 0 || chemV <= 0) return null;
    const molarity = (1000 * chemW) / (chemM * chemV);
    const hConc = Math.max(1e-14, molarity);
    const ph = -Math.log10(hConc);
    return { molarity: molarity.toFixed(4), ph: ph.toFixed(2) };
  }, [chemW, chemM, chemV]);

  const [vecP, setVecP] = useState(10);
  const [vecQ, setVecQ] = useState(10);
  const [vecAlpha, setVecAlpha] = useState(60);
  const vecResult = useMemo(() => {
    const rad = (vecAlpha * Math.PI) / 180;
    const r = Math.sqrt(vecP * vecP + vecQ * vecQ + 2 * vecP * vecQ * Math.cos(rad));
    const thetaRad = Math.atan2(vecQ * Math.sin(rad), vecP + vecQ * Math.cos(rad));
    const thetaDeg = (thetaRad * 180) / Math.PI;
    return { r: r.toFixed(3), theta: thetaDeg.toFixed(2) };
  }, [vecP, vecQ, vecAlpha]);

  // 4b. Accounting Equation & Finance Time Value of Money (TVM)
  const [accAssets, setAccAssets] = useState(500000);
  const [accLiabilities, setAccLiabilities] = useState(180000);
  const [accEquity, setAccEquity] = useState(320000);
  const accBalanceDiff = accAssets - (accLiabilities + accEquity);

  const [finPv, setFinPv] = useState(10000);
  const [finRate, setFinRate] = useState(10);
  const [finYears, setFinYears] = useState(5);
  const finResult = useMemo(() => {
    const r = Math.max(0, finRate) / 100;
    const n = Math.max(0, finYears);
    const pv = Math.max(0, finPv);
    const fv = pv * Math.pow(1 + r, n);
    return {
      fv: fv.toFixed(2),
      interest: (fv - pv).toFixed(2),
    };
  }, [finPv, finRate, finYears]);

  // 4c. English Grammar & Board Transformation Reference
  const [grammarRuleKey, setGrammarRuleKey] = useState<'voice' | 'narration' | 'conditional' | 'completing'>('voice');
  const GRAMMAR_RULES: Record<
    'voice' | 'narration' | 'conditional' | 'completing',
    {
      titleBn: string;
      titleEn: string;
      formula: string;
      exampleEn: string;
      tipBn: string;
    }
  > = {
    voice: {
      titleBn: 'Active → Passive (Modal / Continuous)',
      titleEn: 'Active → Passive Voice Formula',
      formula: 'Object (as Subject) + am/is/are/was/were + being + V3 + by + Subject (Object form)',
      exampleEn: 'Active: The students are solving the problem. → Passive: The problem is being solved by the students.',
      tipBn: 'বোর্ড পরীক্ষার টিপস: Who থাকলে By whom দিয়ে শুরু করে Auxiliary verb আগে বসাবে।',
    },
    narration: {
      titleBn: 'Direct → Indirect Speech (Interrogative / Optative)',
      titleEn: 'Direct → Indirect Narration Rule',
      formula: 'Reporting Verb (asked/wished) + if/whether or Wh-word + Subject + Past Tense Verb',
      exampleEn: 'Direct: He said to me, "Did you read the chapter?" → Indirect: He asked me if I had read the chapter.',
      tipBn: 'বোর্ড পরীক্ষার টিপস: Indirect speech-এ প্রশ্নবোধক চিহ্ন (?) থাকে না এবং verb সর্বদা subject-এর পরে বসে।',
    },
    conditional: {
      titleBn: '3rd Conditional (Completing Sentences)',
      titleEn: '2nd & 3rd Conditional Structures',
      formula: 'If + Sub + had + V3, Sub + would/could/might + have + V3',
      exampleEn: 'If he had studied regularly, he would have achieved GPA 5.00.',
      tipBn: 'বোর্ড পরীক্ষার টিপস: Had + Sub + V3 দিয়ে শুরু হলেও (Inversion) পরের অংশে would have + V3 বসে।',
    },
    completing: {
      titleBn: 'Lest / Hardly / No sooner...than',
      titleEn: 'High-Frequency Board Connectors',
      formula: 'lest + Sub + should/might + V1  |  No sooner had + Sub + V3 ... than + Sub + V2',
      exampleEn: 'Walk fast lest you should miss the morning class.',
      tipBn: 'বোর্ড পরীক্ষার টিপস: lest-এর পরে কখনো not বা negative শব্দ বসে না।',
    },
  };

  // 4b. Accounting Equation & Finance Time Value of Money (TVM)
  const [accAssets, setAccAssets] = useState(500000);
  const [accLiabilities, setAccLiabilities] = useState(180000);
  const [accEquity, setAccEquity] = useState(320000);
  const accBalanceDiff = accAssets - (accLiabilities + accEquity);

  const [finPv, setFinPv] = useState(10000);
  const [finRate, setFinRate] = useState(10);
  const [finYears, setFinYears] = useState(5);
  const finResult = useMemo(() => {
    const r = Math.max(0, finRate) / 100;
    const n = Math.max(0, finYears);
    const pv = Math.max(0, finPv);
    const fv = pv * Math.pow(1 + r, n);
    return {
      fv: fv.toFixed(2),
      interest: (fv - pv).toFixed(2),
    };
  }, [finPv, finRate, finYears]);

  // 4c. English Grammar & Board Transformation Reference
  const [grammarRuleKey, setGrammarRuleKey] = useState<'voice' | 'narration' | 'conditional' | 'completing'>('voice');
  const GRAMMAR_RULES: Record<
    'voice' | 'narration' | 'conditional' | 'completing',
    {
      titleBn: string;
      titleEn: string;
      formula: string;
      exampleEn: string;
      tipBn: string;
    }
  > = {
    voice: {
      titleBn: 'Active → Passive (Modal / Continuous)',
      titleEn: 'Active → Passive Voice Formula',
      formula: 'Object (as Subject) + am/is/are/was/were + being + V3 + by + Subject (Object form)',
      exampleEn: 'Active: The students are solving the problem. → Passive: The problem is being solved by the students.',
      tipBn: 'বোর্ড পরীক্ষার টিপস: Who থাকলে By whom দিয়ে শুরু করে Auxiliary verb আগে বসাবে।',
    },
    narration: {
      titleBn: 'Direct → Indirect Speech (Interrogative / Optative)',
      titleEn: 'Direct → Indirect Narration Rule',
      formula: 'Reporting Verb (asked/wished) + if/whether or Wh-word + Subject + Past Tense Verb',
      exampleEn: 'Direct: He said to me, "Did you read the chapter?" → Indirect: He asked me if I had read the chapter.',
      tipBn: 'বোর্ড পরীক্ষার টিপস: Indirect speech-এ প্রশ্নবোধক চিহ্ন (?) থাকে না এবং verb সর্বদা subject-এর পরে বসে।',
    },
    conditional: {
      titleBn: '3rd Conditional (Completing Sentences)',
      titleEn: '2nd & 3rd Conditional Structures',
      formula: 'If + Sub + had + V3, Sub + would/could/might + have + V3',
      exampleEn: 'If he had studied regularly, he would have achieved GPA 5.00.',
      tipBn: 'বোর্ড পরীক্ষার টিপস: Had + Sub + V3 দিয়ে শুরু হলেও (Inversion) পরের অংশে would have + V3 বসে।',
    },
    completing: {
      titleBn: 'Lest / Hardly / No sooner...than',
      titleEn: 'High-Frequency Board Connectors',
      formula: 'lest + Sub + should/might + V1  |  No sooner had + Sub + V3 ... than + Sub + V2',
      exampleEn: 'Walk fast lest you should miss the morning class.',
      tipBn: 'বোর্ড পরীক্ষার টিপস: lest-এর পরে কখনো not বা negative শব্দ বসে না।',
    },
  };

  // 5. Academic Glossary State
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [glossaryArea, setGlossaryArea] = useState('all');
  const glossaryAreas = useMemo(
    () => Array.from(new Set(ACADEMIC_GLOSSARY.map((g) => g.subjectArea))),
    []
  );
  const filteredGlossary = useMemo(() => {
    const kw = glossaryQuery.trim().toLowerCase();
    return ACADEMIC_GLOSSARY.filter((item) => {
      if (glossaryArea !== 'all' && item.subjectArea !== glossaryArea) return false;
      if (
        kw &&
        !`${item.termEn} ${item.termBn} ${item.definitionEn} ${item.definitionBn} ${item.subjectArea}`
          .toLowerCase()
          .includes(kw)
      ) {
        return false;
      }
      return true;
    });
  }, [glossaryQuery, glossaryArea]);

  // 6. Interactive STEM SVG Concept Diagrams State
  const [projV0, setProjV0] = useState(28);
  const [projAngle, setProjAngle] = useState(45);
  const projMetrics = useMemo(() => {
    const g = 9.8;
    const rad = (projAngle * Math.PI) / 180;
    const hMax = (projV0 * projV0 * Math.sin(rad) * Math.sin(rad)) / (2 * g);
    const range = (projV0 * projV0 * Math.sin(2 * rad)) / g;
    const flightT = (2 * projV0 * Math.sin(rad)) / g;
    return {
      hMax: hMax.toFixed(2),
      range: range.toFixed(2),
      flightT: flightT.toFixed(2),
      hVal: hMax,
      rVal: range,
    };
  }, [projV0, projAngle]);

  const [ohmVoltage, setOhmVoltage] = useState(12);
  const [ohmResistance, setOhmResistance] = useState(6);
  const ohmCurrent = ohmResistance > 0 ? ohmVoltage / ohmResistance : 0;
  const ohmPower = ohmVoltage * ohmCurrent;

  const [lensFocal, setLensFocal] = useState(15);
  const [lensObjDist, setLensObjDist] = useState(30);
  const lensImgDist = useMemo(() => {
    if (lensObjDist === lensFocal) return null;
    return (lensFocal * lensObjDist) / (lensObjDist - lensFocal);
  }, [lensFocal, lensObjDist]);

  const [hybridMode, setHybridMode] = useState<'sp3' | 'sp2' | 'sp'>('sp3');

  const minsDisplay = String(Math.floor(secondsRemaining / 60)).padStart(2, '0');
  const secsDisplay = String(secondsRemaining % 60).padStart(2, '0');

  return (
    <StudentLayout
      title={t('স্মার্ট স্টাডি টুলকিট ও সলভার', 'Smart Study Toolkit & Solvers')}
      subtitle={t(
        'পমোডোরো ফোকাস টাইমার, SSC/HSC GPA ক্যালকুলেটর, ক্লাস ৬–১২ সিলেবাস, শব্দকোষ ও ইন্টারেক্টিভ ডায়াগ্রাম',
        'Pomodoro timer, SSC/HSC GPA calculator, Class 6–12 syllabus, glossary & interactive STEM diagrams'
      )}
    >
      <div className="space-y-6">
        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'focus', icon: Timer, label: t('ফোকাস টাইমার', 'Focus Timer') },
              { id: 'gpa', icon: Calculator, label: t('SSC / HSC GPA', 'SSC / HSC GPA') },
              { id: 'countdown', icon: CalendarDays, label: t('ক্লাস ৬–১২ সিলেবাস', 'Class 6–12 Syllabus') },
              { id: 'solvers', icon: Wrench, label: t('বিষয়ভিত্তিক সলভার', 'Subject Solvers') },
              { id: 'glossary', icon: BookOpen, label: t('শব্দকোষ (Glossary)', 'Glossary') },
              { id: 'diagrams', icon: Compass, label: t('ইন্টারেক্টিভ ডায়াগ্রাম', 'Concept Diagrams') },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
                  activeTab === tab.id
                    ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                    : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/10 dark:border-white/10 text-[#202824]/80 dark:text-[#F2EFE9]/80'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. Focus Timer & Ambient Audio */}
        {activeTab === 'focus' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 sm:p-8 space-y-6 text-center">
              <div className="flex flex-wrap justify-center gap-2">
                {[
                  { mins: 15, label: t('১৫ মি. স্প্রিন্ট', '15m Sprint') },
                  { mins: 25, label: t('২৫ মি. পমোডোরো', '25m Pomodoro') },
                  { mins: 50, label: t('৫০ মি. ডিপ স্টাডি', '50m Deep Study') },
                ].map((p) => (
                  <button
                    key={p.mins}
                    type="button"
                    onClick={() => selectPreset(p.mins)}
                    className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold ${
                      presetMinutes === p.mins
                        ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                        : 'border-[#202824]/15 dark:border-white/15'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="font-mono text-6xl sm:text-7xl font-bold tabular-nums tracking-tight text-[#203A32] dark:text-[#D8B878]">
                {minsDisplay}:{secsDisplay}
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[44px]"
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{timerRunning ? t('বিরতি দিন', 'Pause') : t('শুরু করুন', 'Start Focus')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => selectPreset(presetMinutes)}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-[#202824]/15 dark:border-white/15 text-sm font-semibold min-h-[44px]"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t('রিসেট', 'Reset')}</span>
                </button>
              </div>

              {focusMessage && (
                <p role="status" className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {focusMessage}
                </p>
              )}

              <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 font-mono">
                {t(
                  `মোট মনোযোগ: ${extras.pomodoroMinutesTotal} মিনিট (${extras.pomodoroSessionsCount} সেশন)`,
                  `Total Focus Logged: ${extras.pomodoroMinutesTotal} min (${extras.pomodoroSessionsCount} sessions)`
                )}
              </p>
            </section>

            <section className="lg:col-span-5 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <div className="flex items-center gap-2">
                {soundMode === 'none' ? (
                  <VolumeX className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" />
                ) : (
                  <Volume2 className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" />
                )}
                <h2 className="font-display text-base font-bold">
                  {t('স্টাডি সাউন্ডস্কেপ (অফলাইন অডিও)', 'Focus Audio Soundscape')}
                </h2>
              </div>
              <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70 leading-relaxed">
                {t(
                  'কোনো বাইরের MP3 ছাড়াই ব্রাউজারে সরাসরি তৈরি নরম মনোযোগ বৃদ্ধিকারী অডিও।',
                  'Gentle ambient audio synthesized directly in your browser with zero external streams.'
                )}
              </p>
              <div className="space-y-2.5">
                {(
                  [
                    { id: 'none', title: t('নীরব (বন্ধ)', 'Mute / Off') },
                    { id: 'brown', title: t('গভীর ব্রাউন নয়েজ (মনোযোগের জন্য)', 'Deep Brown Noise (Concentration)') },
                    { id: 'rain', title: t('বর্ষার মৃদু বৃষ্টির ধ্বনি', 'Soft Study Rain') },
                    { id: 'calm', title: t('শান্ত আলফা হারমোনিক টোন', 'Calm Alpha Harmonic Tone') },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSoundMode(s.id)}
                    className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors ${
                      soundMode === s.id
                        ? 'border-[#203A32] bg-[#203A32]/10 dark:border-[#D8B878] dark:bg-[#D8B878]/15 font-semibold'
                        : 'border-[#202824]/10 dark:border-white/10'
                    }`}
                  >
                    {s.title}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* 2. NCTB SSC & HSC GPA Calculator */}
        {activeTab === 'gpa' && (
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#202824]/10 dark:border-white/10 pb-4">
              <div className="space-y-2">
                <div className="inline-flex rounded-lg border border-[#202824]/15 dark:border-white/15 p-1 bg-[#F7F5F0] dark:bg-[#101714]">
                  <button
                    type="button"
                    onClick={() => setGpaMode('ssc')}
                    className={`px-3 py-1 rounded text-xs font-semibold ${
                      gpaMode === 'ssc'
                        ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                        : ''
                    }`}
                  >
                    {t('SSC (৯ম–১০ম শ্রেণি)', 'SSC (Class 9–10)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGpaMode('hsc')}
                    className={`px-3 py-1 rounded text-xs font-semibold ${
                      gpaMode === 'hsc'
                        ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                        : ''
                    }`}
                  >
                    {t('HSC (একাদশ–দ্বাদশ)', 'HSC (Class 11–12)')}
                  </button>
                </div>
                <h2 className="font-display text-lg font-bold">
                  {gpaMode === 'ssc'
                    ? t('NCTB SSC GPA ও ৪র্থ বিষয় ক্যালকুলেটর', 'NCTB SSC GPA & Optional Subject Calculator')
                    : t('NCTB HSC GPA ও ৪র্থ বিষয় ক্যালকুলেটর', 'NCTB HSC GPA & 4th Subject Calculator')}
                </h2>
                <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {t(
                    '৪র্থ বিষয়ে ২.০০-এর উপরের অতিরিক্ত পয়েন্ট (GP − ২) মূল গড়ে যোগ হয়ে চূড়ান্ত GPA নির্ণিত হয়।',
                    'Applies official NCTB bonus formula: (4th Subject GP − 2) added to core subjects, capped at 5.00.'
                  )}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">{t('সম্ভাব্য GPA', 'Estimated GPA')}</p>
                <p className="font-mono text-3xl font-bold text-[#203A32] dark:text-[#D8B878] tabular-nums">
                  {gpaResult.gpa}
                </p>
                {gpaResult.isGolden && (
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {t('গোল্ডেন A+ অর্জনযোগ্য!', 'Golden A+ Achieved!')}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: t('বাংলা (১ম + ২য় সম্মিলিত)', 'Bangla (Combined)'), val: gpBangla, set: setGpBangla },
                { label: t('ইংরেজি (১ম + ২য় সম্মিলিত)', 'English (Combined)'), val: gpEnglish, set: setGpEnglish },
                ...(gpaMode === 'ssc'
                  ? [
                      { label: t('সাধারণ গণিত (SSC)', 'General Mathematics'), val: gpSscMath, set: setGpSscMath },
                      { label: t('বাংলাদেশ ও বিশ্বপরিচয় / বিজ্ঞান', 'BGS / General Science'), val: gpSscBgs, set: setGpSscBgs },
                    ]
                  : []),
                { label: t('তথ্য ও যোগাযোগ প্রযুক্তি (ICT)', 'ICT'), val: gpIct, set: setGpIct },
                { label: t('বিভাগীয় বিষয় ১', 'Group Subject 1'), val: gpMain1, set: setGpMain1 },
                { label: t('বিভাগীয় বিষয় ২', 'Group Subject 2'), val: gpMain2, set: setGpMain2 },
                { label: t('বিভাগীয় বিষয় ৩', 'Group Subject 3'), val: gpMain3, set: setGpMain3 },
                { label: t('৪র্থ বিষয় (ঐচ্ছিক বোনাস)', '4th Optional Subject'), val: gpFourth, set: setGpFourth },
              ].map((row) => (
                <div key={row.label} className="space-y-1.5">
                  <label className="block text-xs font-semibold">{row.label}</label>
                  <select
                    value={row.val}
                    onChange={(e) => row.set(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                  >
                    {GRADE_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 3. Countdown & Interactive Class 6-12 Syllabus Checklist */}
        {activeTab === 'countdown' && (
          <div className="space-y-6">
            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
              <div>
                <p className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                  {t('পরীক্ষা কাউন্টডাউন', 'Target Exam Countdown')}
                </p>
                <p className="font-mono text-4xl font-bold tabular-nums mt-1">
                  {daysUntilExam} <span className="text-base font-normal opacity-75">{t('দিন বাকি', 'days left')}</span>
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">{t('লক্ষ্য পরীক্ষার তারিখ', 'Target Exam Date')}</label>
                <input
                  type="date"
                  value={extras.targetExamDate}
                  onChange={(e) => {
                    const next = { ...extras, targetExamDate: e.target.value };
                    saveExtrasState(firebaseUser?.uid, next);
                    setExtras(next);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                  <span>{t('অধ্যায় সম্পন্ন অগ্রগতি', 'Syllabus Completion')}</span>
                  <span className="font-mono">{completedInView}/{checklistChapters.length} ({syllabusPct}%)</span>
                </div>
                <div className="h-3 rounded-full bg-[#F7F5F0] dark:bg-[#101714] overflow-hidden">
                  <div
                    className="h-full bg-[#203A32] dark:bg-[#D8B878] transition-all"
                    style={{ width: `${syllabusPct}%` }}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-base font-bold flex items-center gap-2">
                  <BookCheck className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" />
                  <span>{t('ক্লাস ৬–১২ বিষয় ও অধ্যায় চেকলিস্ট (+৮ কয়েন)', 'Class 6–12 Chapter Checklist (+8 Coins each)')}</span>
                </h2>
                {profile ? (
                  <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] text-[#203A32] dark:text-[#D8B878]">
                    {profile.academicYear}
                  </span>
                ) : (
                  <select
                    value={syllabusClassFilter}
                    onChange={(e) => setSyllabusClassFilter(e.target.value)}
                    aria-label={t('শ্রেণি', 'Class')}
                    className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-semibold"
                  >
                    <option value="all">{t('সকল শ্রেণি (৬ষ্ঠ–দ্বাদশ)', 'All Classes (6–12)')}</option>
                    {ALL_CLASS_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {lang === 'bn' ? opt.nameBn : opt.nameEn}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {checklistSubjects.map((subj) => {
                  const subChs = checklistChapters.filter((c) => c.subjectId === subj.id);
                  if (subChs.length === 0) return null;
                  return (
                    <div
                      key={subj.id}
                      className="p-4 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/50 dark:bg-[#101714]/50 space-y-2.5"
                    >
                      <h3 className="font-display text-sm font-bold text-[#203A32] dark:text-[#D8B878]">
                        {lang === 'bn' ? subj.nameBn : subj.nameEn}
                      </h3>
                      <div className="space-y-1.5">
                        {subChs.map((ch) => {
                          const done = extras.completedChapterIds.includes(ch.id);
                          return (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => toggleChapterChecklist(ch.id)}
                              className="w-full text-left flex items-center justify-between gap-2 py-1.5 px-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-xs sm:text-sm"
                            >
                              <span className={done ? 'line-through opacity-65' : ''}>
                                {lang === 'bn' ? ch.titleBn : ch.titleEn}
                              </span>
                              {done ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                              ) : (
                                <Circle className="w-4 h-4 text-[#202824]/30 dark:text-white/30 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* 4. STEM & ICT Quick Solvers */}
        {activeTab === 'solvers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <h2 className="font-display text-base font-bold">
                {t('ICT সংখ্যা পদ্ধতি রূপান্তরক (৩য় অধ্যায়)', 'ICT Number System Converter')}
              </h2>
              <div className="flex gap-2">
                <select
                  value={baseFrom}
                  onChange={(e) => setBaseFrom(Number(e.target.value) as 2 | 8 | 10 | 16)}
                  className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                >
                  <option value={10}>DEC (10)</option>
                  <option value={2}>BIN (2)</option>
                  <option value={8}>OCT (8)</option>
                  <option value={16}>HEX (16)</option>
                </select>
                <input
                  type="text"
                  value={baseInput}
                  onChange={(e) => setBaseInput(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                />
              </div>
              {baseResults ? (
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">DEC: <strong>{baseResults.dec}</strong></div>
                  <div className="p-2.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">BIN: <strong>{baseResults.bin}</strong></div>
                  <div className="p-2.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">OCT: <strong>{baseResults.oct}</strong></div>
                  <div className="p-2.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">HEX: <strong>{baseResults.hex}</strong></div>
                </div>
              ) : (
                <p className="text-xs text-red-600">{t('সঠিক অঙ্ক লিখুন।', 'Enter valid digits for the selected base.')}</p>
              )}
            </section>

            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <h2 className="font-display text-base font-bold">
                {t('দ্বিঘাত সমীকরণ সমাধান (ax² + bx + c = 0)', 'Quadratic Equation Solver')}
              </h2>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs mb-1 font-mono">a</label>
                  <input type="number" value={qa} onChange={(e) => setQa(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-xs mb-1 font-mono">b</label>
                  <input type="number" value={qb} onChange={(e) => setQb(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-xs mb-1 font-mono">c</label>
                  <input type="number" value={qc} onChange={(e) => setQc(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] font-mono text-xs sm:text-sm font-semibold">
                {quadResult}
              </div>
            </section>

            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <h2 className="font-display text-base font-bold">
                {t('রসায়ন মোলারিটি ও pH ক্যালকুলেটর (S = 1000w / MV)', 'Chemistry Molarity & pH Solver')}
              </h2>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs mb-1">w (g)</label>
                  <input type="number" value={chemW} onChange={(e) => setChemW(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-xs mb-1">M (g/mol)</label>
                  <input type="number" value={chemM} onChange={(e) => setChemM(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-xs mb-1">V (mL)</label>
                  <input type="number" value={chemV} onChange={(e) => setChemV(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
              </div>
              {chemResult && (
                <div className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] font-mono text-xs sm:text-sm font-semibold">
                  Molarity (S) = {chemResult.molarity} M · Strong Acid pH ≈ {chemResult.ph}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <h2 className="font-display text-base font-bold">
                {t('পদার্থবিজ্ঞান ভেক্টর লব্ধি ও কোণ (P, Q, α)', 'Physics 2-Vector Resultant Solver')}
              </h2>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs mb-1 font-mono">P</label>
                  <input type="number" value={vecP} onChange={(e) => setVecP(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-xs mb-1 font-mono">Q</label>
                  <input type="number" value={vecQ} onChange={(e) => setVecQ(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-xs mb-1 font-mono">α (deg)</label>
                  <input type="number" value={vecAlpha} onChange={(e) => setVecAlpha(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] font-mono text-xs sm:text-sm font-semibold">
                Resultant R = {vecResult.r} · Direction θ = {vecResult.theta}° (from P)
              </div>
            </section>

            {/* Accounting Equation & Finance TVM Solver */}
            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <h2 className="font-display text-base font-bold">
                {t('হিসাব সমীকরণ (A = L + OE) ও ফিন্যান্স TVM', 'Accounting Equation & Finance TVM')}
              </h2>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs mb-1">{t('সম্পদ (A)', 'Assets (A)')}</label>
                  <input type="number" value={accAssets} onChange={(e) => setAccAssets(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-xs mb-1">{t('দায় (L)', 'Liabilities (L)')}</label>
                  <input type="number" value={accLiabilities} onChange={(e) => setAccLiabilities(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-xs mb-1">{t('মালিকানাস্বত্ব (OE)', 'Equity (OE)')}</label>
                  <input type="number" value={accEquity} onChange={(e) => setAccEquity(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] font-mono text-xs font-semibold">
                {accBalanceDiff === 0
                  ? t('হিসাব সমীকরণ সুষম (A = L + OE ✓)', 'Balanced: A = L + OE ✓')
                  : t(`পার্থক্য: ${accBalanceDiff.toLocaleString()} টাকা`, `Imbalance Delta: ${accBalanceDiff.toLocaleString()}`)}
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#202824]/10 dark:border-white/10">
                <div>
                  <label className="block text-xs mb-1">PV (৳)</label>
                  <input type="number" value={finPv} onChange={(e) => setFinPv(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-xs mb-1">{t('সুদ (%)', 'Rate (%)')}</label>
                  <input type="number" value={finRate} onChange={(e) => setFinRate(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-xs mb-1">{t('বছর (n)', 'Years (n)')}</label>
                  <input type="number" value={finYears} onChange={(e) => setFinYears(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono" />
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] font-mono text-xs font-semibold">
                FV = ৳{finResult.fv} · {t('চক্রবৃদ্ধি সুদ', 'Compound Interest')} = ৳{finResult.interest}
              </div>
            </section>

            {/* English Grammar & Board Transformation Quick Reference */}
            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold">
                  {t('ইংরেজি গ্রামার ও বোর্ড নিয়ম চেকার', 'English Grammar & Board Rule Checker')}
                </h2>
                <select
                  aria-label={t('গ্রামার নিয়ম', 'Grammar Rule')}
                  value={grammarRuleKey}
                  onChange={(e) =>
                    setGrammarRuleKey(e.target.value as 'voice' | 'narration' | 'conditional' | 'completing')
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-semibold"
                >
                  <option value="voice">{t('Voice Change', 'Voice Change')}</option>
                  <option value="narration">{t('Narration', 'Narration')}</option>
                  <option value="conditional">{t('Conditionals', 'Conditionals')}</option>
                  <option value="completing">{t('Lest / No Sooner', 'Connectors')}</option>
                </select>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] space-y-2 text-xs">
                <p className="font-semibold text-[#203A32] dark:text-[#D8B878]">
                  {lang === 'bn' ? GRAMMAR_RULES[grammarRuleKey].titleBn : GRAMMAR_RULES[grammarRuleKey].titleEn}
                </p>
                <p className="font-mono text-[11px] sm:text-xs leading-relaxed">
                  {GRAMMAR_RULES[grammarRuleKey].formula}
                </p>
                <p className="text-[#202824]/85 dark:text-[#F2EFE9]/85 leading-relaxed">
                  {GRAMMAR_RULES[grammarRuleKey].exampleEn}
                </p>
                <p className="text-[#315B4D] dark:text-[#D8B878] font-medium">
                  {GRAMMAR_RULES[grammarRuleKey].tipBn}
                </p>
              </div>
            </section>
          </div>
        )}

        {/* 5. Academic Glossary Search */}
        {activeTab === 'glossary' && (
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold">
                  {t('বিজ্ঞান, বাণিজ্য ও মানবিক একাডেমিক শব্দকোষ', 'Academic Bilingual Glossary (Class 6–12)')}
                </h2>
                <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {t('বোর্ড পরীক্ষার সংজ্ঞা ও মূল পরিভাষা বাংলা ও ইংরেজিতে দ্রুত খুঁজুন।', 'Instant bilingual definitions for exam-ready conceptual clarity.')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={glossaryArea}
                  onChange={(e) => setGlossaryArea(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-semibold"
                >
                  <option value="all">{t('সকল বিষয়', 'All Areas')}</option>
                  {glossaryAreas.map((area) => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    type="search"
                    value={glossaryQuery}
                    onChange={(e) => setGlossaryQuery(e.target.value)}
                    placeholder={t('টার্ম খুঁজুন...', 'Search glossary...')}
                    className="pl-8 pr-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredGlossary.map((entry) => (
                <article
                  key={entry.termEn}
                  className="p-4 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/60 dark:bg-[#101714]/60 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[#203A32] dark:text-[#D8B878]">
                      {entry.termBn} · {entry.termEn}
                    </h3>
                    <span className="text-[11px] font-mono opacity-65">{entry.subjectArea}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#202824]/85 dark:text-[#F2EFE9]/85">
                    {lang === 'bn' ? entry.definitionBn : entry.definitionEn}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 6. 4 Interactive SVG Concept Diagrams */}
        {activeTab === 'diagrams' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Diagram 1: Projectile Motion */}
            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold">
                  {t('১. প্রাসের গতিপথ (Projectile Motion)', '1. Projectile Trajectory Simulator')}
                </h2>
                <span className="text-xs font-mono text-[#315B4D] dark:text-[#D8B878]">g = 9.8 m/s²</span>
              </div>
              <svg viewBox="0 0 320 150" className="w-full h-44 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                <line x1="20" y1="125" x2="300" y2="125" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
                <line x1="20" y1="15" x2="20" y2="125" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
                {(() => {
                  const scaleX = Math.min(260 / Math.max(20, projMetrics.rVal), 2.5);
                  const scaleY = Math.min(95 / Math.max(10, projMetrics.hVal), 2.2);
                  const endX = 20 + projMetrics.rVal * scaleX;
                  const peakX = 20 + (projMetrics.rVal * scaleX) / 2;
                  const ctrlY = 125 - 2 * (projMetrics.hVal * scaleY);
                  const peakY = 125 - projMetrics.hVal * scaleY;
                  return (
                    <>
                      <path
                        d={`M 20 125 Q ${peakX} ${ctrlY} ${endX} 125`}
                        fill="none"
                        stroke="#203A32"
                        className="dark:stroke-[#D8B878]"
                        strokeWidth="3"
                      />
                      <line x1={peakX} y1={peakY} x2={peakX} y2="125" strokeDasharray="3 3" stroke="#C47D3B" strokeWidth="1.5" />
                      <circle cx={peakX} cy={peakY} r="4" fill="#C47D3B" />
                      <circle cx={endX} cy="125" r="4" fill="#10b981" />
                      <text x={peakX + 6} y={Math.max(14, peakY + 4)} className="fill-current text-[10px] font-mono">
                        Hmax={projMetrics.hMax}m
                      </text>
                    </>
                  );
                })()}
              </svg>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-mono">v₀ = {projV0} m/s</span>
                  <input type="range" min={10} max={50} value={projV0} onChange={(e) => setProjV0(Number(e.target.value))} className="w-full" />
                </label>
                <label className="space-y-1">
                  <span className="font-mono">θ = {projAngle}°</span>
                  <input type="range" min={15} max={80} value={projAngle} onChange={(e) => setProjAngle(Number(e.target.value))} className="w-full" />
                </label>
              </div>
              <p className="font-mono text-xs bg-[#F7F5F0] dark:bg-[#101714] p-2.5 rounded-lg">
                H = {projMetrics.hMax} m · R = {projMetrics.range} m · T = {projMetrics.flightT} s
              </p>
            </section>

            {/* Diagram 2: Ohm's Law Circuit */}
            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold">
                  {t('২. ওহমের সূত্র ও তড়িৎ বর্তনী (V = IR)', "2. Ohm's Law Interactive Circuit")}
                </h2>
                <span className="text-xs font-mono text-[#315B4D] dark:text-[#D8B878]">I = {ohmCurrent.toFixed(2)} A</span>
              </div>
              <svg viewBox="0 0 320 150" className="w-full h-44 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                <rect x="55" y="32" width="210" height="86" rx="10" fill="none" stroke="currentColor" strokeOpacity="0.65" strokeWidth="2.5" />
                <rect x="35" y="60" width="40" height="30" rx="4" fill="#203A32" />
                <text x="55" y="79" textAnchor="middle" fill="#FFFFFF" className="text-[10px] font-mono">{ohmVoltage}V</text>
                <rect x="125" y="18" width="70" height="26" rx="4" fill="#C47D3B" />
                <text x="160" y="35" textAnchor="middle" fill="#FFFFFF" className="text-[10px] font-mono">R={ohmResistance}Ω</text>
                <text x="160" y="95" textAnchor="middle" className="fill-current text-xs font-mono font-bold">
                  I = {ohmCurrent.toFixed(2)} A · P = {ohmPower.toFixed(1)} W
                </text>
              </svg>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-mono">Voltage (V) = {ohmVoltage} V</span>
                  <input type="range" min={2} max={24} value={ohmVoltage} onChange={(e) => setOhmVoltage(Number(e.target.value))} className="w-full" />
                </label>
                <label className="space-y-1">
                  <span className="font-mono">Resistance (R) = {ohmResistance} Ω</span>
                  <input type="range" min={1} max={20} value={ohmResistance} onChange={(e) => setOhmResistance(Number(e.target.value))} className="w-full" />
                </label>
              </div>
            </section>

            {/* Diagram 3: Convex Lens Ray Diagram */}
            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold">
                  {t('৩. উত্তল লেন্সের আলোক রশ্মি চিত্র', '3. Convex Lens Ray Diagram')}
                </h2>
                <span className="text-xs font-mono text-[#315B4D] dark:text-[#D8B878]">1/f = 1/u + 1/v</span>
              </div>
              <svg viewBox="0 0 320 150" className="w-full h-44 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                <line x1="12" y1="75" x2="308" y2="75" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
                <ellipse cx="160" cy="75" rx="8" ry="52" fill="#203A32" fillOpacity="0.18" stroke="#203A32" strokeWidth="2" />
                <circle cx={160 - lensFocal * 2} cy="75" r="2.5" fill="#C47D3B" />
                <circle cx={160 + lensFocal * 2} cy="75" r="2.5" fill="#C47D3B" />
                {(() => {
                  const objX = Math.max(22, 160 - lensObjDist * 2);
                  const imgX = lensImgDist !== null ? Math.min(298, Math.max(22, 160 + lensImgDist * 2)) : 298;
                  const mag = lensImgDist !== null ? -(lensImgDist / lensObjDist) : -1;
                  const imgTipY = Math.min(135, Math.max(15, 75 - mag * 30));
                  return (
                    <>
                      <line x1={objX} y1="75" x2={objX} y2="45" stroke="#10b981" strokeWidth="3" />
                      <line x1={objX} y1="45" x2="160" y2="45" stroke="#D8B878" strokeWidth="1.5" />
                      <line x1="160" y1="45" x2={imgX} y2={imgTipY} stroke="#D8B878" strokeWidth="1.5" />
                      <line x1={objX} y1="45" x2={imgX} y2={imgTipY} stroke="#315B4D" strokeDasharray="3 3" strokeWidth="1.5" />
                      {lensImgDist !== null && <line x1={imgX} y1="75" x2={imgX} y2={imgTipY} stroke="#C47D3B" strokeWidth="3" />}
                    </>
                  );
                })()}
              </svg>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-mono">f = {lensFocal} cm</span>
                  <input type="range" min={10} max={25} value={lensFocal} onChange={(e) => setLensFocal(Number(e.target.value))} className="w-full" />
                </label>
                <label className="space-y-1">
                  <span className="font-mono">u = {lensObjDist} cm</span>
                  <input type="range" min={12} max={55} value={lensObjDist} onChange={(e) => setLensObjDist(Number(e.target.value))} className="w-full" />
                </label>
              </div>
              <p className="font-mono text-xs bg-[#F7F5F0] dark:bg-[#101714] p-2.5 rounded-lg">
                {lensImgDist === null
                  ? t('বিম্ব অসীমে গঠিত হবে (u = f)', 'Image forms at Infinity (u = f)')
                  : `v = ${lensImgDist.toFixed(1)} cm · ${lensImgDist > 0 ? t('বাস্তব ও উল্টো', 'Real & Inverted') : t('অবাস্তব ও সোজা', 'Virtual & Erect')}`}
              </p>
            </section>

            {/* Diagram 4: Carbon Hybridization & Functional Groups */}
            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold">
                  {t('৪. কার্বন সংকরায়ন ও কার্যকরী মূলক', '4. Carbon Hybridization & Organic Groups')}
                </h2>
                <div className="flex gap-1.5">
                  {(['sp3', 'sp2', 'sp'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setHybridMode(m)}
                      className={`px-2.5 py-1 rounded text-xs font-mono font-bold ${
                        hybridMode === m
                          ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                          : 'bg-[#F7F5F0] dark:bg-[#101714]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <svg viewBox="0 0 320 130" className="w-full h-36 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                <circle cx="160" cy="65" r="16" fill="#203A32" />
                <text x="160" y="69" textAnchor="middle" fill="#FFFFFF" className="text-xs font-mono font-bold">C</text>
                {hybridMode === 'sp3' && (
                  <>
                    <line x1="160" y1="49" x2="160" y2="18" stroke="currentColor" strokeWidth="2.5" />
                    <line x1="146" y1="74" x2="115" y2="104" stroke="currentColor" strokeWidth="2.5" />
                    <line x1="174" y1="74" x2="205" y2="104" stroke="currentColor" strokeWidth="2.5" />
                    <line x1="174" y1="58" x2="208" y2="42" stroke="currentColor" strokeWidth="2.5" />
                    <text x="20" y="25" className="fill-current text-xs font-mono">CH₄ · Tetrahedral · 109.5°</text>
                  </>
                )}
                {hybridMode === 'sp2' && (
                  <>
                    <line x1="176" y1="61" x2="225" y2="61" stroke="#C47D3B" strokeWidth="2.5" />
                    <line x1="176" y1="69" x2="225" y2="69" stroke="#C47D3B" strokeWidth="2.5" />
                    <line x1="148" y1="53" x2="120" y2="25" stroke="currentColor" strokeWidth="2.5" />
                    <line x1="148" y1="77" x2="120" y2="105" stroke="currentColor" strokeWidth="2.5" />
                    <text x="20" y="25" className="fill-current text-xs font-mono">C=C · Trigonal Planar · 120°</text>
                  </>
                )}
                {hybridMode === 'sp' && (
                  <>
                    <line x1="176" y1="59" x2="232" y2="59" stroke="#10b981" strokeWidth="2" />
                    <line x1="176" y1="65" x2="232" y2="65" stroke="#10b981" strokeWidth="2" />
                    <line x1="176" y1="71" x2="232" y2="71" stroke="#10b981" strokeWidth="2" />
                    <line x1="144" y1="65" x2="96" y2="65" stroke="currentColor" strokeWidth="2.5" />
                    <text x="20" y="25" className="fill-current text-xs font-mono">C≡C · Linear · 180°</text>
                  </>
                )}
              </svg>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
                <div className="p-2 rounded bg-[#F7F5F0] dark:bg-[#101714]">-OH · Alcohol</div>
                <div className="p-2 rounded bg-[#F7F5F0] dark:bg-[#101714]">-CHO · Aldehyde</div>
                <div className="p-2 rounded bg-[#F7F5F0] dark:bg-[#101714]">-COOH · Acid</div>
                <div className="p-2 rounded bg-[#F7F5F0] dark:bg-[#101714]">-CO- · Ketone</div>
              </div>
            </section>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
