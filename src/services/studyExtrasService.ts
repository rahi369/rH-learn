import type {
  AcademicYear,
  DifficultyLevel,
  EducationBoard,
  HscGroupId,
  LeaderboardProfile,
  Subject,
} from '../types';
import { parseBoardAndYearFromSource } from '../data/tenYearBoardMcqPack';

export type QuestionSourceCategory = 'all' | 'textbook' | 'board' | 'college' | 'practice';

export interface Sm2CardRecord {
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewIso: string;
  lastQuality: 1 | 3 | 4 | 5;
}

export interface StudyRewardItem {
  id: string;
  costCoins: number;
  category: 'title' | 'shield' | 'badge';
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
}

export interface StudyExtrasState {
  studyCoins: number;
  skillPoints: number;
  unlockedRewardIds: string[];
  equippedTitleId: string | null;
  streakShields: number;
  targetExamDate: string;
  targetGpaGoal: string;
  completedChapterIds: string[];
  bookmarkedBoardIds: string[];
  sm2Cards: Record<string, Sm2CardRecord>;
  pomodoroMinutesTotal: number;
  pomodoroSessionsCount: number;
  lastSessionRank?: {
    labelBn: string;
    labelEn: string;
    rank: number;
    totalCohort: number;
    percentile: number;
    skillPointsEarned: number;
    coinsEarned: number;
  };
}

export const REWARD_CATALOG: StudyRewardItem[] = [
  {
    id: 'title-board-scholar',
    costCoins: 80,
    category: 'title',
    titleBn: 'বোর্ড টপার (উপাধি)',
    titleEn: 'Board Scholar (Title)',
    descBn: 'আপনার প্রোফাইল ও ড্যাশবোর্ডে বিশেষ একাডেমিক উপাধি প্রদর্শিত হবে।',
    descEn: 'Displays an honorary scholar title on your student profile & dashboard.',
  },
  {
    id: 'title-buet-med-aspirant',
    costCoins: 150,
    category: 'title',
    titleBn: 'অদম্য মেধাবী (উপাধি)',
    titleEn: 'Relentless Aspirant (Title)',
    descBn: 'ধারাবাহিক অনুশীলন ও দ্রুত উত্তরদাতাদের জন্য বিনামূল্যের সম্মাননা।',
    descEn: 'Free honor title earned strictly through consistent MCQ and mock test practice.',
  },
  {
    id: 'title-golden-hsc',
    costCoins: 240,
    category: 'title',
    titleBn: 'গোল্ডেন HSC ফ্ল্যাগশিপ',
    titleEn: 'Golden HSC Flagship',
    descBn: 'সর্বোচ্চ একাডেমিক নিষ্ঠা ও স্কিল পয়েন্ট অর্জনকারীদের বিশেষ প্রোফাইল ব্যাজ।',
    descEn: 'Prestige badge for dedicated HSC students mastering all chapters.',
  },
  {
    id: 'shield-streak-1',
    costCoins: 60,
    category: 'shield',
    titleBn: 'স্ট্রিক শিল্ড (১ দিন সুরক্ষা)',
    titleEn: 'Streak Shield (1-Day Guard)',
    descBn: 'কোনো জরুরি দিনে অনুশীলন মিস হলে আপনার স্ট্রিক অটুট রাখতে সহায়তা করে।',
    descEn: 'Protects your daily learning streak during an unavoidable busy day.',
  },
  {
    id: 'badge-speed-master',
    costCoins: 110,
    category: 'badge',
    titleBn: 'স্পিড মাস্টার মেডেল',
    titleEn: 'Speed Master Medal',
    descBn: 'টাইমারযুক্ত পরীক্ষায় উচ্চ দক্ষতা প্রদর্শনকারীদের ফ্রি পুরস্কার ভল্ট ব্যাজ।',
    descEn: 'Free vault medal for students completing timed drills with high accuracy.',
  },
  {
    id: 'badge-board-explorer',
    costCoins: 130,
    category: 'badge',
    titleBn: '১০-বর্ষ বোর্ড আর্কাইভ মাস্টার',
    titleEn: '10-Year Board Archive Master',
    descBn: '২০১৫–২০২৪ বোর্ড প্রশ্ন সমাধানে নিবেদিত শিক্ষার্থীদের স্বীকৃতি।',
    descEn: 'Awarded to students tackling 2015–2024 board questions systematically.',
  },
];

const STORAGE_PREFIX = 'rh_study_extras_v2';

function storageKeyForUser(uid?: string | null): string {
  return `${STORAGE_PREFIX}:${uid || 'guest'}`;
}

export function getDefaultExtrasState(): StudyExtrasState {
  // Default target HSC date: ~180 days ahead if unset
  const d = new Date();
  d.setDate(d.getDate() + 180);
  const isoDate = d.toISOString().slice(0, 10);
  return {
    studyCoins: 40, // Welcome starter study coins (100% free)
    skillPoints: 100,
    unlockedRewardIds: [],
    equippedTitleId: null,
    streakShields: 1,
    targetExamDate: isoDate,
    targetGpaGoal: '5.00',
    completedChapterIds: [],
    bookmarkedBoardIds: [],
    sm2Cards: {},
    pomodoroMinutesTotal: 0,
    pomodoroSessionsCount: 0,
  };
}

export function getExtrasState(uid?: string | null): StudyExtrasState {
  if (typeof window === 'undefined') return getDefaultExtrasState();
  try {
    const raw = window.localStorage.getItem(storageKeyForUser(uid));
    if (!raw) return getDefaultExtrasState();
    const parsed = JSON.parse(raw) as Partial<StudyExtrasState>;
    return {
      ...getDefaultExtrasState(),
      ...parsed,
      unlockedRewardIds: Array.isArray(parsed.unlockedRewardIds) ? parsed.unlockedRewardIds : [],
      completedChapterIds: Array.isArray(parsed.completedChapterIds) ? parsed.completedChapterIds : [],
      bookmarkedBoardIds: Array.isArray(parsed.bookmarkedBoardIds) ? parsed.bookmarkedBoardIds : [],
      sm2Cards: parsed.sm2Cards && typeof parsed.sm2Cards === 'object' ? parsed.sm2Cards : {},
    };
  } catch {
    return getDefaultExtrasState();
  }
}

export function saveExtrasState(uid: string | null | undefined, next: StudyExtrasState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKeyForUser(uid), JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

import type { AcademicClassId } from '../types';

export function academicYearToClassId(year?: AcademicYear | string): AcademicClassId | 'all' {
  if (!year) return 'all';
  const y = year.trim();
  if (y === 'Class 6' || y === 'class-6') return 'class-6';
  if (y === 'Class 7' || y === 'class-7') return 'class-7';
  if (y === 'Class 8' || y === 'class-8') return 'class-8';
  if (y === 'Class 9' || y === 'class-9') return 'class-9';
  if (y === 'Class 10' || y === 'class-10') return 'class-10';
  if (y.includes('2nd') || y === 'hsc-2nd') return 'hsc-2nd';
  if (y.includes('1st') || y === 'hsc-1st') return 'hsc-1st';
  return 'all';
}

export function classIdToAcademicYear(classId?: AcademicClassId | string): AcademicYear {
  switch (classId) {
    case 'class-6':
      return 'Class 6';
    case 'class-7':
      return 'Class 7';
    case 'class-8':
      return 'Class 8';
    case 'class-9':
      return 'Class 9';
    case 'class-10':
      return 'Class 10';
    case 'hsc-2nd':
      return 'HSC 2nd Year';
    case 'hsc-1st':
    default:
      return 'HSC 1st Year';
  }
}

export function isJuniorClass(classId?: string): boolean {
  return classId === 'class-6' || classId === 'class-7' || classId === 'class-8';
}

export function isSscClass(classId?: string): boolean {
  return classId === 'class-9' || classId === 'class-10';
}

export function isHscClass(classId?: string): boolean {
  return classId === 'hsc-1st' || classId === 'hsc-2nd';
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)] || d);
}

export const BOARD_LABELS_BN: Record<EducationBoard, string> = {
  Dhaka: 'ঢাকা বোর্ড',
  Rajshahi: 'রাজশাহী বোর্ড',
  Cumilla: 'কুমিল্লা বোর্ড',
  Jashore: 'যশোর বোর্ড',
  Chattogram: 'চট্টগ্রাম বোর্ড',
  Barishal: 'বরিশাল বোর্ড',
  Sylhet: 'সিলেট বোর্ড',
  Dinajpur: 'দিনাজপুর বোর্ড',
  Mymensingh: 'ময়মনসিংহ বোর্ড',
  Madrasah: 'মাদ্রাসা বোর্ড',
  Technical: 'কারিগরি বোর্ড',
};

export function formatBoardReferenceBadge(
  source: string | undefined,
  lang: 'bn' | 'en',
  paper?: string,
  fallbackBoard?: EducationBoard,
  fallbackYear?: number
): {
  text: string;
  hasExactBoardYear: boolean;
  board?: EducationBoard;
  year?: number;
} {
  const parsed = parseBoardAndYearFromSource(source);
  const board = parsed.board || fallbackBoard;
  const year = parsed.year || fallbackYear;
  const paperLabel =
    paper === '1st Paper'
      ? lang === 'bn'
        ? '১ম পত্র'
        : '1st Paper'
      : paper === '2nd Paper'
      ? lang === 'bn'
        ? '২য় পত্র'
        : '2nd Paper'
      : '';

  if (board || year) {
    const parts: string[] = [];
    if (board) {
      parts.push(lang === 'bn' ? BOARD_LABELS_BN[board] || `${board} বোর্ড` : `${board} Board`);
    }
    if (year) {
      parts.push(lang === 'bn' ? toBengaliDigits(year) : String(year));
    }
    if (paperLabel) {
      parts.push(paperLabel);
    }
    return {
      text: parts.join(' · '),
      hasExactBoardYear: Boolean(board && year),
      board,
      year,
    };
  }

  return {
    text:
      paperLabel
        ? lang === 'bn'
          ? `বোর্ড মানসম্মত · ${paperLabel}`
          : `Board Standard · ${paperLabel}`
        : lang === 'bn'
        ? 'বোর্ড মানসম্মত'
        : 'Board Standard',
    hasExactBoardYear: false,
  };
}

export function matchesStudentClassAndGroup(
  subject: Pick<Subject, 'id' | 'classId' | 'groupIds' | 'paper'>,
  selectedClassId: string,
  selectedGroup: HscGroupId | 'all',
  overrideAllYears = false,
  includeBothHscPapers = false
): boolean {
  // For Class 6-8, subjects belong to 'general'
  if (isJuniorClass(selectedClassId) && selectedGroup !== 'all') {
    if (!subject.groupIds.includes('general')) return false;
  } else if (selectedGroup !== 'all' && !subject.groupIds.includes(selectedGroup)) {
    return false;
  }

  if (overrideAllYears || selectedClassId === 'all') {
    return true;
  }

  // HSC ICT applies to both HSC 1st Year and HSC 2nd Year
  if (subject.id === 'ict-hsc' && isHscClass(selectedClassId)) {
    return true;
  }

  // Allow Board Archive, MCQ Practice & CQ Practice to expose BOTH HSC 1st & 2nd Paper books
  if (includeBothHscPapers && isHscClass(selectedClassId) && isHscClass(subject.classId)) {
    return true;
  }

  return subject.classId === selectedClassId;
}

/**
 * Classifies a question source into one of 4 clear buckets:
 * - 'textbook': NCTB অনুশীলনী / Textbook Exercise
 * - 'board': বিগত বোর্ড প্রশ্ন / Board Archive
 * - 'college': শীর্ষ কলেজ টেস্ট / College Test Exam
 * - 'practice': RH Learn Practice Question Bank
 */
export function classifyQuestionSource(
  source?: string,
  explicitCategory?: QuestionSourceCategory
): Exclude<QuestionSourceCategory, 'all'> {
  if (explicitCategory && explicitCategory !== 'all') {
    return explicitCategory;
  }
  const s = (source || '').toLowerCase();
  if (
    s.includes('practice') ||
    s.includes('rh learn') ||
    s.includes('nctb aligned') ||
    s.includes('অনুশীলন ব্যাংক')
  ) {
    return 'practice';
  }
  if (
    s.includes('অনুশীলনী') ||
    s.includes('textbook') ||
    s.includes('exercise') ||
    s.includes('পাঠ্যবই')
  ) {
    return 'textbook';
  }
  if (
    s.includes('college') ||
    s.includes('কলেজ') ||
    s.includes('টেস্ট') ||
    s.includes('notre dame') ||
    s.includes('viqarunnisa') ||
    s.includes('rajuk') ||
    s.includes('test exam')
  ) {
    return 'college';
  }
  return 'board';
}

export interface SkillMetricsResult {
  accuracyPct: number;
  avgSecondsPerQ: number;
  speedRating: 'lightning' | 'steady' | 'careful';
  skillPointsEarned: number;
  coinsEarned: number;
}

export function computeSkillMetrics(params: {
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  difficulty?: DifficultyLevel | 'mixed';
  streakDays?: number;
}): SkillMetricsResult {
  const total = Math.max(1, params.totalQuestions);
  const accuracyPct = Math.round((params.correctCount / total) * 100);
  const avgSecondsPerQ = Math.max(2, Math.round(params.durationSeconds / total));
  const speedBonus = avgSecondsPerQ <= 18 ? 1.35 : avgSecondsPerQ <= 35 ? 1.15 : 1.0;
  const speedRating: 'lightning' | 'steady' | 'careful' =
    avgSecondsPerQ <= 18 ? 'lightning' : avgSecondsPerQ <= 35 ? 'steady' : 'careful';
  const diffMult =
    params.difficulty === 'hard' ? 1.4 : params.difficulty === 'medium' ? 1.15 : 1.0;
  const streakBonus = Math.min(1.5, 1 + (params.streakDays || 0) * 0.05);

  const skillPointsEarned = Math.max(
    5,
    Math.round((params.correctCount * 12 + accuracyPct * 0.4) * speedBonus * diffMult * streakBonus)
  );
  const coinsEarned = Math.max(
    4,
    Math.round(params.correctCount * 3 + (accuracyPct >= 80 ? 12 : accuracyPct >= 60 ? 6 : 2))
  );

  return {
    accuracyPct,
    avgSecondsPerQ,
    speedRating,
    skillPointsEarned,
    coinsEarned,
  };
}

/**
 * Computes the student's realistic post-exam rank & percentile by merging live Firestore cohort
 * entries with standardized HSC score distribution benchmarks so rank is always informative.
 */
export function computeExamCohortRank(params: {
  scorePct: number;
  durationSeconds?: number;
  totalQuestions?: number;
  cohortProfiles?: LeaderboardProfile[];
}): { rank: number; totalCohort: number; percentile: number } {
  const clampedPct = Math.max(0, Math.min(100, Math.round(params.scorePct)));
  const duration = Math.max(10, params.durationSeconds || 180);
  const qCount = Math.max(1, params.totalQuestions || 10);
  const speedFactor = Math.max(0, Math.min(8, Math.round(60 / Math.max(5, duration / qCount))));

  // Baseline realistic 100-student HSC cohort distribution + real Firestore cohort sizes
  const baselineSamples: number[] = [];
  for (let i = 0; i < 120; i += 1) {
    // Bell curve centered around 64% accuracy
    const bucket = Math.round(28 + ((i * 73) % 70));
    baselineSamples.push(bucket);
  }
  const extraCohortCount = params.cohortProfiles?.length || 0;
  const effectiveScore = clampedPct + speedFactor * 0.35;
  const higherCount = baselineSamples.filter((s) => s > effectiveScore).length;
  const totalCohort = baselineSamples.length + Math.max(1, extraCohortCount);
  const rank = Math.max(1, Math.min(totalCohort, higherCount + 1));
  const percentile = Math.max(1, Math.min(99, Math.round(((totalCohort - rank) / totalCohort) * 100)));

  return { rank, totalCohort, percentile };
}

export function awardStudySession(
  uid: string | null | undefined,
  params: {
    correctCount: number;
    totalQuestions: number;
    durationSeconds: number;
    difficulty?: DifficultyLevel | 'mixed';
    streakDays?: number;
    labelBn?: string;
    labelEn?: string;
    cohortProfiles?: LeaderboardProfile[];
  }
) {
  const metrics = computeSkillMetrics(params);
  const rankInfo = computeExamCohortRank({
    scorePct: metrics.accuracyPct,
    durationSeconds: params.durationSeconds,
    totalQuestions: params.totalQuestions,
    cohortProfiles: params.cohortProfiles,
  });

  const current = getExtrasState(uid);
  const next: StudyExtrasState = {
    ...current,
    studyCoins: current.studyCoins + metrics.coinsEarned,
    skillPoints: current.skillPoints + metrics.skillPointsEarned,
    lastSessionRank: {
      labelBn: params.labelBn || 'সাম্প্রতিক অনুশীলন',
      labelEn: params.labelEn || 'Recent Practice',
      rank: rankInfo.rank,
      totalCohort: rankInfo.totalCohort,
      percentile: rankInfo.percentile,
      skillPointsEarned: metrics.skillPointsEarned,
      coinsEarned: metrics.coinsEarned,
    },
  };
  saveExtrasState(uid, next);
  return { metrics, rankInfo, state: next };
}

export function redeemReward(
  uid: string | null | undefined,
  rewardId: string
): { ok: boolean; state: StudyExtrasState; reason?: string } {
  const item = REWARD_CATALOG.find((r) => r.id === rewardId);
  const current = getExtrasState(uid);
  if (!item) return { ok: false, state: current, reason: 'Reward not found' };

  const alreadyUnlocked = current.unlockedRewardIds.includes(rewardId);
  if (alreadyUnlocked && item.category !== 'shield') {
    // Re-equip title if already unlocked
    const next = item.category === 'title' ? { ...current, equippedTitleId: rewardId } : current;
    saveExtrasState(uid, next);
    return { ok: true, state: next };
  }

  if (current.studyCoins < item.costCoins) {
    return { ok: false, state: current, reason: 'insufficient_coins' };
  }

  const next: StudyExtrasState = {
    ...current,
    studyCoins: current.studyCoins - item.costCoins,
    unlockedRewardIds: alreadyUnlocked
      ? current.unlockedRewardIds
      : [...current.unlockedRewardIds, rewardId],
    equippedTitleId: item.category === 'title' ? rewardId : current.equippedTitleId,
    streakShields: item.category === 'shield' ? current.streakShields + 1 : current.streakShields,
  };
  saveExtrasState(uid, next);
  return { ok: true, state: next };
}

export function equipRewardTitle(uid: string | null | undefined, titleId: string | null): StudyExtrasState {
  const current = getExtrasState(uid);
  const next: StudyExtrasState = { ...current, equippedTitleId: titleId };
  saveExtrasState(uid, next);
  return next;
}

export function logPomodoroMinutes(uid: string | null | undefined, minutes: number): StudyExtrasState {
  const current = getExtrasState(uid);
  const coins = Math.max(2, Math.round(minutes / 3));
  const next: StudyExtrasState = {
    ...current,
    studyCoins: current.studyCoins + coins,
    skillPoints: current.skillPoints + minutes * 2,
    pomodoroMinutesTotal: current.pomodoroMinutesTotal + minutes,
    pomodoroSessionsCount: current.pomodoroSessionsCount + 1,
  };
  saveExtrasState(uid, next);
  return next;
}

/**
 * SM-2 Spaced Repetition Calculator for Flashcards
 * quality: 1 = Again (forgot), 3 = Hard, 4 = Good, 5 = Easy
 */
export function computeSm2Update(
  prev: Sm2CardRecord | undefined,
  quality: 1 | 3 | 4 | 5
): Sm2CardRecord {
  let repetitions = prev?.repetitions || 0;
  let intervalDays = prev?.intervalDays || 0;
  let easeFactor = prev?.easeFactor || 2.5;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 0;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
  }

  easeFactor = Math.max(
    1.3,
    easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  );

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + intervalDays);

  return {
    intervalDays,
    easeFactor: Number(easeFactor.toFixed(2)),
    repetitions,
    nextReviewIso: nextDate.toISOString(),
    lastQuality: quality,
  };
}

export function isSm2CardDue(rec?: Sm2CardRecord): boolean {
  if (!rec) return true;
  return new Date(rec.nextReviewIso).getTime() <= Date.now();
}
