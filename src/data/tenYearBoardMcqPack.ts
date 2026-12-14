import type { EducationBoard, ExamCategory } from '../types/index.ts';
import {
  HSC_MCQS_PACK,
  type SeedBoardQuestionItem,
  type SeedChapterItem,
  type SeedExamItem,
  type SeedMcqItem,
} from './hscCurriculumPack.ts';
import { SCHOOL_MCQS_PACK } from './schoolCurriculumPack.ts';
import { HSC_TEN_YEAR_RAW_ARCHIVE, type CompactBoardMcqEntry } from './boardArchiveHsc.ts';
import { SSC_EXTRA_CHAPTERS, SSC_TEN_YEAR_RAW_ARCHIVE } from './boardArchiveSsc.ts';
import { JUNIOR_EXTRA_CHAPTERS, JUNIOR_TEN_YEAR_RAW_ARCHIVE } from './boardArchiveJunior.ts';

export const ALL_BANGLADESH_BOARDS: EducationBoard[] = [
  'Dhaka',
  'Rajshahi',
  'Cumilla',
  'Jashore',
  'Chattogram',
  'Barishal',
  'Sylhet',
  'Dinajpur',
  'Mymensingh',
  'Madrasah',
  'Technical',
];

export const LAST_TEN_YEARS: number[] = [
  2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015,
];

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'] as const;

const BOARD_ALIASES: Array<{ board: EducationBoard; patterns: string[] }> = [
  { board: 'Dhaka', patterns: ['dhaka', 'ঢাকা'] },
  { board: 'Rajshahi', patterns: ['rajshahi', 'রাজশাহী'] },
  { board: 'Cumilla', patterns: ['cumilla', 'comilla', 'কুমিল্লা'] },
  { board: 'Jashore', patterns: ['jashore', 'jessore', 'যশোর'] },
  { board: 'Chattogram', patterns: ['chattogram', 'chittagong', 'চট্টগ্রাম'] },
  { board: 'Barishal', patterns: ['barishal', 'barisal', 'বরিশাল'] },
  { board: 'Sylhet', patterns: ['sylhet', 'সিলেট'] },
  { board: 'Dinajpur', patterns: ['dinajpur', 'দিনাজপুর'] },
  { board: 'Mymensingh', patterns: ['mymensingh', 'ময়মনসিংহ', 'ময়মনসিংহ'] },
  { board: 'Madrasah', patterns: ['madrasah', 'madrasa', 'alim', 'dakhil', 'মাদ্রাসা', 'মাদরাসা'] },
  { board: 'Technical', patterns: ['technical', 'bteb', 'কারিগরি'] },
];

const BN_DIGIT_MAP: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

function normalizeDigits(text: string): string {
  return text.replace(/[০-৯]/g, (ch) => BN_DIGIT_MAP[ch] || ch);
}

export function parseBoardAndYearFromSource(source?: string): {
  board?: EducationBoard;
  year?: number;
} {
  if (!source) return {};
  const lower = source.toLowerCase();
  let foundBoard: EducationBoard | undefined;
  for (const item of BOARD_ALIASES) {
    if (item.patterns.some((p) => lower.includes(p))) {
      foundBoard = item.board;
      break;
    }
  }
  const normalized = normalizeDigits(source);
  const yearMatch = normalized.match(/\b(201[5-9]|202[0-9])\b/);
  const foundYear = yearMatch ? Number(yearMatch[1]) : undefined;
  return { board: foundBoard, year: foundYear };
}

function buildSourceLabel(entry: CompactBoardMcqEntry): string {
  const stage =
    entry.classId.startsWith('hsc-')
      ? 'HSC'
      : entry.classId === 'class-9' || entry.classId === 'class-10'
      ? 'SSC'
      : `NCTB ${entry.classId.toUpperCase()}`;
  return `${entry.board} Board ${stage} ${entry.year}`.slice(0, 180);
}

const ALL_RAW_ENTRIES: CompactBoardMcqEntry[] = [
  ...HSC_TEN_YEAR_RAW_ARCHIVE,
  ...SSC_TEN_YEAR_RAW_ARCHIVE,
  ...JUNIOR_TEN_YEAR_RAW_ARCHIVE,
];

// Deterministic per-subject counters so IDs stay short, clean, and 100% unique
const subjectSeqMap = new Map<string, number>();

export interface SeedMcqWithClass extends SeedMcqItem {
  classId?: string;
}

export interface SeedBoardQuestionWithClass extends SeedBoardQuestionItem {
  classId?: string;
}

const HSC_EXTRA_CHAPTERS: SeedChapterItem[] = [
  { id: 'phy1-ch-3', subjectId: 'physics-1st', order: 3, titleBn: 'অধ্যায় ৩: গতিবিদ্যা (Dynamics)', titleEn: 'Chapter 3: Dynamics & Projectile Motion', summaryBn: 'প্রাস, বৃত্তীয় গতি ও গতির লেখচিত্র।', summaryEn: 'Projectile motion, kinematics, and motion graphs.', isPublished: true },
  { id: 'phy1-ch-7', subjectId: 'physics-1st', order: 7, titleBn: 'অধ্যায় ৭: পদার্থের গাঠনিক ধর্ম', titleEn: 'Chapter 7: Structural Properties of Matter', summaryBn: 'স্থিতিস্থাপকতা, সান্দ্রতা ও পৃষ্ঠটান।', summaryEn: 'Elasticity, viscosity, and surface tension.', isPublished: true },
  { id: 'phy1-ch-8', subjectId: 'physics-1st', order: 8, titleBn: 'অধ্যায় ৮: পর্যাবৃত্ত গতি', titleEn: 'Chapter 8: Periodic Motion', summaryBn: 'সরল দোলন গতি, দোলক ও শক্তির রূপান্তর।', summaryEn: 'Simple harmonic motion, pendulum, and oscillation energy.', isPublished: true },
  { id: 'phy1-ch-9', subjectId: 'physics-1st', order: 9, titleBn: 'অধ্যায় ৯: তরঙ্গ', titleEn: 'Chapter 9: Waves & Sound', summaryBn: 'অগ্রগামী ও স্থির তরঙ্গ, বীট ও ডপলার ক্রিয়া।', summaryEn: 'Progressive and standing waves, beats, and intensity.', isPublished: true },
  { id: 'phy1-ch-10', subjectId: 'physics-1st', order: 10, titleBn: 'অধ্যায় ১০: আদর্শ গ্যাস ও গ্যাসের গতিতত্ত্ব', titleEn: 'Chapter 10: Ideal Gas & Kinetic Theory', summaryBn: 'গ্যাস সূত্রাবলি, গড় বর্গবেগের বর্গমূল ও জলীয়বাষ্প।', summaryEn: 'Gas laws, RMS velocity, and humidity.', isPublished: true },
  { id: 'phy2-ch-5', subjectId: 'physics-2nd', order: 5, titleBn: 'অধ্যায় ৫: তড়িৎচৌম্বক আবেশ ও দিকপরিবর্তী প্রবাহ', titleEn: 'Chapter 5: Electromagnetic Induction & AC', summaryBn: 'ফ্যারাডের সূত্র, ট্রান্সফরমার ও পর্যাবৃত্ত প্রবাহ।', summaryEn: 'Faraday laws, transformers, and alternating current.', isPublished: true },
  { id: 'phy2-ch-8', subjectId: 'physics-2nd', order: 8, titleBn: 'অধ্যায় ৮: আধুনিক পদার্থবিজ্ঞানের সূচনা', titleEn: 'Chapter 8: Modern Physics & Semiconductors', summaryBn: 'আলোকতড়িৎ ক্রিয়া, আপেক্ষিকতা, নিউক্লীয় পদার্থ ও সেমিকন্ডাক্টর।', summaryEn: 'Photoelectric effect, relativity, nuclear physics, and logic gates.', isPublished: true },
  { id: 'chem2-ch-3', subjectId: 'chemistry-2nd', order: 3, titleBn: 'অধ্যায় ৩: পরিমাণগত রসায়ন ও তড়িৎ রসায়ন', titleEn: 'Chapter 3: Quantitative & Electrochemistry', summaryBn: 'মোলারিটি, টাইট্রেশন, জারণ-বিজারণ ও ফ্যারাডের সূত্র।', summaryEn: 'Titration, redox reactions, and Faraday electrolysis.', isPublished: true },
];

export const EXTRA_CURRICULUM_CHAPTERS: SeedChapterItem[] = [
  ...HSC_EXTRA_CHAPTERS,
  ...SSC_EXTRA_CHAPTERS,
  ...JUNIOR_EXTRA_CHAPTERS,
];

export const TEN_YEAR_BOARD_MCQS: SeedMcqWithClass[] = [];
export const TEN_YEAR_BOARD_QUESTIONS: SeedBoardQuestionWithClass[] = [];

for (const entry of ALL_RAW_ENTRIES) {
  const nextSeq = (subjectSeqMap.get(entry.subjectId) || 0) + 1;
  subjectSeqMap.set(entry.subjectId, nextSeq);

  const safeSlug = entry.subjectId.replace(/[^a-zA-Z0-9_-]/g, '-');
  const mcqId = `mcq-10yr-${safeSlug}-${String(nextSeq).padStart(2, '0')}`;
  const bqId = `bq-10yr-${safeSlug}-${String(nextSeq).padStart(2, '0')}`;
  const isClass10Synthetic = entry.classId === 'class-10';
  const source = isClass10Synthetic
    ? 'RH Learn SSC Practice Bank (NCTB Aligned)'
    : buildSourceLabel(entry);

  TEN_YEAR_BOARD_MCQS.push({
    id: mcqId,
    questionText: entry.q.slice(0, 1480),
    options: [
      entry.o[0].slice(0, 390),
      entry.o[1].slice(0, 390),
      entry.o[2].slice(0, 390),
      entry.o[3].slice(0, 390),
    ],
    correctIndex: entry.a,
    explanation: entry.e.slice(0, 1980),
    subjectId: entry.subjectId,
    chapterId: entry.chapterId,
    classId: entry.classId,
    difficulty: entry.difficulty,
    source,
    sourceCategory: isClass10Synthetic ? 'practice' : 'board',
    verificationStatus: isClass10Synthetic ? 'pending' : 'verified',
    isPublished: true,
  });

  if (isClass10Synthetic) {
    continue;
  }

  const formattedContent = [
    entry.q,
    `ক) ${entry.o[0]}`,
    `খ) ${entry.o[1]}`,
    `গ) ${entry.o[2]}`,
    `ঘ) ${entry.o[3]}`,
    `সঠিক উত্তর: ${OPTION_LABELS[entry.a]}) ${entry.o[entry.a]}`,
    entry.e ? `ব্যাখ্যা: ${entry.e}` : '',
  ]
    .filter(Boolean)
    .join('\n')
    .slice(0, 3950);

  TEN_YEAR_BOARD_QUESTIONS.push({
    id: bqId,
    board: entry.board,
    year: entry.year,
    classId: entry.classId,
    groupId: entry.groupId,
    subjectId: entry.subjectId,
    chapterId: entry.chapterId,
    questionType: 'mcq',
    content: formattedContent,
    source,
    verificationStatus: 'verified',
    isPublished: true,
  });
}

export interface SeedExamWithCategory extends SeedExamItem {
  examCategory?: ExamCategory;
}

const ALL_CURATED_MCQS: SeedMcqItem[] = [
  ...HSC_MCQS_PACK,
  ...SCHOOL_MCQS_PACK,
  ...TEN_YEAR_BOARD_MCQS,
];

function collectSubjectQuestionIds(subjectIds: string[], targetCount: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const sid of subjectIds) {
    for (const q of ALL_CURATED_MCQS) {
      if (q.subjectId === sid && !seen.has(q.id)) {
        seen.add(q.id);
        out.push(q.id);
        if (out.length >= targetCount) return out;
      }
    }
  }
  return out;
}

function makeFullModelExam(params: {
  id: string;
  title: string;
  instructions: string;
  subjectId: string;
  poolSubjectIds: string[];
  groupId: 'general' | 'science' | 'humanities' | 'business-studies';
  examCategory: ExamCategory;
  targetCount: number;
  negativeMarkingPerWrong?: number;
}): SeedExamWithCategory | null {
  const qIds = collectSubjectQuestionIds(params.poolSubjectIds, params.targetCount);
  if (qIds.length === 0) return null;
  return {
    id: params.id,
    title: params.title,
    instructions: params.instructions,
    subjectId: params.subjectId,
    groupId: params.groupId,
    examCategory: params.examCategory,
    questionIds: qIds,
    durationMinutes: qIds.length,
    totalMarks: qIds.length,
    negativeMarkingPerWrong: params.negativeMarkingPerWrong ?? 0.25,
    availableFrom: '2024-01-01T00:00:00.000Z',
    availableUntil: '2030-12-31T23:59:59.000Z',
    resultReleaseAt: '2024-01-01T00:00:00.000Z',
    isPublished: true,
  };
}

export const TEN_YEAR_MODEL_EXAMS: SeedExamWithCategory[] = [
  makeFullModelExam({
    id: 'exam-hsc-ict-board-25',
    title: 'HSC ICT ১০ বছরের বোর্ড স্ট্যান্ডার্ড মডেল টেস্ট (২৫ MCQ)',
    instructions: 'প্রতিটি প্রশ্নের মান ১। বোর্ড পরীক্ষার পূর্ণাঙ্গ ২৫ নম্বরের আদলে নির্ধারিত সময় ও প্রশ্ন।',
    subjectId: 'ict-hsc',
    poolSubjectIds: ['ict-hsc'],
    groupId: 'science',
    examCategory: 'board_prep',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-hsc-phy1-board-25',
    title: 'পদার্থবিজ্ঞান ১ম পত্র — বোর্ড আর্কাইভ পূর্ণাঙ্গ টেস্ট (২৫ MCQ)',
    instructions: 'HSC ১ম বর্ষ পদার্থবিজ্ঞান ১ম পত্রের ২৫টি বাছাইকৃত বোর্ড ও অনুশীলনী MCQ।',
    subjectId: 'physics-1st',
    poolSubjectIds: ['physics-1st'],
    groupId: 'science',
    examCategory: 'board_prep',
    targetCount: 25,
  }),
  makeFullModelExam({
    id: 'exam-hsc-phy2-board-25',
    title: 'পদার্থবিজ্ঞান ২য় পত্র — বোর্ড আর্কাইভ পূর্ণাঙ্গ টেস্ট (২৫ MCQ)',
    instructions: 'HSC ২য় বর্ষ পদার্থবিজ্ঞান ২য় পত্রের ২৫টি বাছাইকৃত বোর্ড ও কলেজ টেস্ট MCQ।',
    subjectId: 'physics-2nd',
    poolSubjectIds: ['physics-2nd'],
    groupId: 'science',
    examCategory: 'board_prep',
    targetCount: 25,
  }),
  makeFullModelExam({
    id: 'exam-hsc-chem1-board-25',
    title: 'রসায়ন ১ম পত্র — ১০ বছরের বোর্ড স্ট্যান্ডার্ড টেস্ট (২৫ MCQ)',
    instructions: 'HSC রসায়ন ১ম পত্রের ২৫টি বোর্ড ও অনুশীলনী MCQ প্রশ্ন।',
    subjectId: 'chemistry-1st',
    poolSubjectIds: ['chemistry-1st'],
    groupId: 'science',
    examCategory: 'board_prep',
    targetCount: 25,
  }),
  makeFullModelExam({
    id: 'exam-hsc-chem2-board-24',
    title: 'রসায়ন ২য় পত্র — জৈব ও পরিমাণগত রসায়ন বোর্ড টেস্ট (২৪ MCQ)',
    instructions: 'HSC রসায়ন ২য় পত্রের ২৪টি বোর্ড স্ট্যান্ডার্ড MCQ প্রশ্ন।',
    subjectId: 'chemistry-2nd',
    poolSubjectIds: ['chemistry-2nd'],
    groupId: 'science',
    examCategory: 'board_prep',
    targetCount: 24,
  }),
  makeFullModelExam({
    id: 'exam-hsc-math1-board-25',
    title: 'উচ্চতর গণিত ১ম পত্র — পূর্ণাঙ্গ বোর্ড মডেল টেস্ট (২৫ MCQ)',
    instructions: 'ম্যাট্রিক্স, ভেক্টর, সরলরেখা ও ক্যালকুলাসের ২৫টি বোর্ড MCQ।',
    subjectId: 'higher-math-1st',
    poolSubjectIds: ['higher-math-1st'],
    groupId: 'science',
    examCategory: 'board_prep',
    targetCount: 25,
  }),
  makeFullModelExam({
    id: 'exam-hsc-math2-board-25',
    title: 'উচ্চতর গণিত ২য় পত্র — পূর্ণাঙ্গ বোর্ড মডেল টেস্ট (২৫ MCQ)',
    instructions: 'জটিল সংখ্যা, কণিক, বিপরীত ত্রিকোণমিতি ও গতিবিদ্যার ২৫টি বোর্ড MCQ।',
    subjectId: 'higher-math-2nd',
    poolSubjectIds: ['higher-math-2nd'],
    groupId: 'science',
    examCategory: 'board_prep',
    targetCount: 25,
  }),
  makeFullModelExam({
    id: 'exam-hsc-bio1-board-24',
    title: 'জীববিজ্ঞান ১ম পত্র — উদ্ভিদবিজ্ঞান বোর্ড টেস্ট (২৪ MCQ)',
    instructions: 'HSC জীববিজ্ঞান ১ম পত্রের ২৪টি বাছাইকৃত বোর্ড MCQ।',
    subjectId: 'biology-1st',
    poolSubjectIds: ['biology-1st'],
    groupId: 'science',
    examCategory: 'board_prep',
    targetCount: 24,
  }),
  makeFullModelExam({
    id: 'exam-hsc-bio2-board-23',
    title: 'জীববিজ্ঞান ২য় পত্র — প্রাণিবিজ্ঞান বোর্ড টেস্ট (২৩ MCQ)',
    instructions: 'HSC জীববিজ্ঞান ২য় পত্রের ২৩টি বাছাইকৃত বোর্ড ও মেডিকেল-স্ট্যান্ডার্ড MCQ।',
    subjectId: 'biology-2nd',
    poolSubjectIds: ['biology-2nd'],
    groupId: 'science',
    examCategory: 'board_prep',
    targetCount: 23,
  }),
  makeFullModelExam({
    id: 'exam-hsc-ban1-board-25',
    title: 'HSC বাংলা ১ম ও ২য় পত্র — বোর্ড আর্কাইভ পূর্ণাঙ্গ টেস্ট (২৫ MCQ)',
    instructions: 'সকল বিভাগের শিক্ষার্থীদের জন্য ২৫টি বাংলা ১ম ও ২য় পত্রের বোর্ড MCQ।',
    subjectId: 'bangla-1st',
    poolSubjectIds: ['bangla-1st', 'bangla-2nd'],
    groupId: 'humanities',
    examCategory: 'board_prep',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-hsc-ban2-board-21',
    title: 'HSC বাংলা ২য় পত্র — ব্যাকরণ ও নির্মিতি বোর্ড টেস্ট (২১ MCQ)',
    instructions: 'HSC ২য় বর্ষের বাংলা ব্যাকরণ বোর্ড মডেল টেস্ট।',
    subjectId: 'bangla-2nd',
    poolSubjectIds: ['bangla-2nd'],
    groupId: 'humanities',
    examCategory: 'board_prep',
    targetCount: 21,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-hsc-eng1-board-25',
    title: 'HSC ইংরেজি ১ম ও ২য় পত্র — বোর্ড মডেল টেস্ট (২৫ MCQ)',
    instructions: 'Comprehension ও Grammar ভিত্তিক ২৫টি বোর্ড MCQ।',
    subjectId: 'english-1st',
    poolSubjectIds: ['english-1st', 'english-2nd'],
    groupId: 'humanities',
    examCategory: 'board_prep',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-hsc-eng2-board-22',
    title: 'HSC ইংরেজি ২য় পত্র — গ্রামার ও ট্রান্সফরমেশন বোর্ড টেস্ট (২২ MCQ)',
    instructions: 'HSC ২য় বর্ষের ইংরেজি গ্রামার বোর্ড মডেল টেস্ট।',
    subjectId: 'english-2nd',
    poolSubjectIds: ['english-2nd'],
    groupId: 'humanities',
    examCategory: 'board_prep',
    targetCount: 22,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-hsc-acc1-board-25',
    title: 'হিসাববিজ্ঞান ১ম ও ২য় পত্র — পূর্ণাঙ্গ বোর্ড টেস্ট (২৫ MCQ)',
    instructions: 'HSC ব্যবসায় শিক্ষা বিভাগের হিসাববিজ্ঞান ২৫ MCQ মডেল টেস্ট।',
    subjectId: 'accounting-1st',
    poolSubjectIds: ['accounting-1st', 'accounting-2nd'],
    groupId: 'business-studies',
    examCategory: 'board_prep',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-hsc-bus-full-25',
    title: 'HSC ২য় বর্ষ ব্যবসায় শিক্ষা — ফিন্যান্স ও ব্যবস্থাপনা মেগা টেস্ট (২৫ MCQ)',
    instructions: 'HSC ২য় বর্ষের হিসাববিজ্ঞান ২য়, ব্যবসায় সংগঠন ২য় ও ফিন্যান্স ২য় পত্র বোর্ড MCQ।',
    subjectId: 'accounting-2nd',
    poolSubjectIds: ['accounting-2nd', 'business-org-2nd', 'finance-2nd'],
    groupId: 'business-studies',
    examCategory: 'full_syllabus',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-hsc-hum1-full-25',
    title: 'HSC ১ম বর্ষ মানবিক — অর্থনীতি, পৌরনীতি ও ইতিহাস মেগা টেস্ট (২৫ MCQ)',
    instructions: 'মানবিক বিভাগের শিক্ষার্থীদের জন্য ২৫টি বোর্ড MCQ মডেল টেস্ট।',
    subjectId: 'economics-1st',
    poolSubjectIds: ['economics-1st', 'civics-1st', 'history-1st'],
    groupId: 'humanities',
    examCategory: 'full_syllabus',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-hsc-hum2-full-25',
    title: 'HSC ২য় বর্ষ মানবিক — অর্থনীতি ও পৌরনীতি ২য় পত্র টেস্ট (২৫ MCQ)',
    instructions: 'HSC ২য় বর্ষ মানবিক বিভাগের ২৫টি বোর্ড MCQ মডেল টেস্ট।',
    subjectId: 'economics-2nd',
    poolSubjectIds: ['economics-2nd', 'civics-2nd', 'history-2nd'],
    groupId: 'humanities',
    examCategory: 'full_syllabus',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-ssc-sci-board-25',
    title: 'SSC বিজ্ঞান চূড়ান্ত বোর্ড মডেল টেস্ট (২৫ MCQ)',
    instructions: 'SSC পদার্থ, রসায়ন, জীববিজ্ঞান ও গণিতের ২৫টি বোর্ড MCQ।',
    subjectId: 'c10-physics',
    poolSubjectIds: ['c10-physics', 'c10-chemistry', 'c10-biology', 'c10-math'],
    groupId: 'science',
    examCategory: 'board_prep',
    targetCount: 25,
  }),
  makeFullModelExam({
    id: 'exam-ssc-hum-board-25',
    title: 'SSC মানবিক পূর্ণাঙ্গ বোর্ড মডেল টেস্ট (২৫ MCQ)',
    instructions: 'SSC ইতিহাস, পৌরনীতি, অর্থনীতি ও ভূগোলের ২৫টি বোর্ড MCQ।',
    subjectId: 'c10-history',
    poolSubjectIds: ['c10-history', 'c10-civics', 'c10-economics', 'c10-geography'],
    groupId: 'humanities',
    examCategory: 'board_prep',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-ssc-bus-board-25',
    title: 'SSC ব্যবসায় শিক্ষা পূর্ণাঙ্গ বোর্ড মডেল টেস্ট (২৫ MCQ)',
    instructions: 'SSC হিসাববিজ্ঞান, ফিন্যান্স ও ব্যবসায় উদ্যোগের ২৫টি বোর্ড MCQ।',
    subjectId: 'c10-accounting',
    poolSubjectIds: ['c10-accounting', 'c10-finance', 'c10-business-ent'],
    groupId: 'business-studies',
    examCategory: 'board_prep',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-c9-sci-board-25',
    title: '৯ম শ্রেণি বিজ্ঞান ও গণিত ফাউন্ডেশন টেস্ট (২৫ MCQ)',
    instructions: '৯ম শ্রেণির পদার্থ, রসায়ন, জীববিজ্ঞান ও সাধারণ গণিতের ২৫টি MCQ।',
    subjectId: 'c9-physics',
    poolSubjectIds: ['c9-physics', 'c9-chemistry', 'c9-biology', 'c9-math'],
    groupId: 'science',
    examCategory: 'subject',
    targetCount: 25,
  }),
  makeFullModelExam({
    id: 'exam-c9-hum-board-25',
    title: '৯ম শ্রেণি মানবিক সমন্বিত মডেল টেস্ট (২৫ MCQ)',
    instructions: '৯ম শ্রেণির ইতিহাস, অর্থনীতি, পৌরনীতি ও ভূগোলের ২৫টি MCQ।',
    subjectId: 'c9-history',
    poolSubjectIds: ['c9-history', 'c9-economics', 'c9-civics', 'c9-geography'],
    groupId: 'humanities',
    examCategory: 'subject',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-c9-bus-board-25',
    title: '৯ম শ্রেণি ব্যবসায় শিক্ষা সমন্বিত মডেল টেস্ট (২৫ MCQ)',
    instructions: '৯ম শ্রেণির হিসাববিজ্ঞান, ফিন্যান্স ও ব্যবসায় উদ্যোগের ২৫টি MCQ।',
    subjectId: 'c9-accounting',
    poolSubjectIds: ['c9-accounting', 'c9-finance', 'c9-business-ent'],
    groupId: 'business-studies',
    examCategory: 'subject',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-c8-all-25',
    title: '৮ম শ্রেণি সর্ববিষয় পূর্ণাঙ্গ মডেল টেস্ট (২৫ MCQ)',
    instructions: '৮ম শ্রেণির গণিত, বিজ্ঞান, ICT, বাংলা ও ইংরেজির ২৫টি MCQ।',
    subjectId: 'c8-math',
    poolSubjectIds: ['c8-math', 'c8-science', 'c8-ict', 'c8-bangla', 'c8-english'],
    groupId: 'general',
    examCategory: 'full_syllabus',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-c7-all-25',
    title: '৭ম শ্রেণি সর্ববিষয় পূর্ণাঙ্গ মডেল টেস্ট (২৫ MCQ)',
    instructions: '৭ম শ্রেণির গণিত, বিজ্ঞান, ICT, বাংলা ও ইংরেজির ২৫টি MCQ।',
    subjectId: 'c7-math',
    poolSubjectIds: ['c7-math', 'c7-science', 'c7-ict', 'c7-bangla', 'c7-english'],
    groupId: 'general',
    examCategory: 'full_syllabus',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
  makeFullModelExam({
    id: 'exam-c6-all-25',
    title: '৬ষ্ঠ শ্রেণি সর্ববিষয় পূর্ণাঙ্গ মডেল টেস্ট (২৫ MCQ)',
    instructions: '৬ষ্ঠ শ্রেণির গণিত, বিজ্ঞান, ICT, বাংলা ও ইংরেজির ২৫টি MCQ।',
    subjectId: 'c6-math',
    poolSubjectIds: ['c6-math', 'c6-science', 'c6-ict', 'c6-bangla', 'c6-english'],
    groupId: 'general',
    examCategory: 'full_syllabus',
    targetCount: 25,
    negativeMarkingPerWrong: 0,
  }),
].filter((item): item is SeedExamWithCategory => item !== null);

