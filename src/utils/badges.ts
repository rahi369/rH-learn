import { DailyTaskLog, LeaderboardProfile } from '../types';

export interface AchievementBadge {
  id: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  earned: boolean;
  progressLabel: string;
}

export function getStudentLevelInfo(xp: number) {
  const safeXp = Math.max(0, Math.round(xp));
  const level = Math.floor(safeXp / 250) + 1;
  const currentLevelStart = (level - 1) * 250;
  const nextLevelAt = level * 250;
  const pct = Math.min(100, Math.round(((safeXp - currentLevelStart) / 250) * 100));
  return { level, safeXp, nextLevelAt, pct };
}

export function computeStudentBadges(params: {
  lb?: LeaderboardProfile | null;
  dailyTask?: DailyTaskLog | null;
  examCount?: number;
}): AchievementBadge[] {
  const lb = params.lb;
  const solved = lb?.totalSolved ?? 0;
  const correct = lb?.totalCorrect ?? 0;
  const streak = Math.max(lb?.streakDays ?? 0, lb?.bestStreakDays ?? 0);
  const accuracy = solved >= 10 ? Math.round((correct / solved) * 100) : 0;
  const xp = lb?.xp ?? 0;
  const dailyDone = Boolean(
    params.dailyTask &&
      params.dailyTask.mcqDone >= params.dailyTask.mcqTarget &&
      params.dailyTask.lessonDone >= params.dailyTask.lessonTarget
  );
  const examCount = params.examCount ?? 0;

  return [
    {
      id: 'first-step',
      titleBn: 'প্রথম পদক্ষেপ',
      titleEn: 'First Step',
      descBn: 'অন্তত ১টি প্রশ্ন সমাধান করা',
      descEn: 'Solve at least 1 practice question',
      earned: solved >= 1,
      progressLabel: `${Math.min(1, solved)}/1`,
    },
    {
      id: 'streak-3',
      titleBn: '৩ দিনের অগ্নিশিখা',
      titleEn: '3-Day Flame',
      descBn: 'টানা ৩ দিন অনুশীলন করা',
      descEn: 'Maintain a 3-day study streak',
      earned: streak >= 3,
      progressLabel: `${Math.min(3, streak)}/3d`,
    },
    {
      id: 'streak-7',
      titleBn: 'সাপ্তাহিক অধ্যবসায়',
      titleEn: '7-Day Streak Master',
      descBn: 'টানা ৭ দিন চর্চা অব্যাহত রাখা',
      descEn: 'Maintain a 7-day study streak',
      earned: streak >= 7,
      progressLabel: `${Math.min(7, streak)}/7d`,
    },
    {
      id: 'solver-50',
      titleBn: '৫০+ প্রশ্ন জয়ী',
      titleEn: '50+ Questions Solved',
      descBn: 'মোট ৫০টি MCQ/মক প্রশ্ন সমাধান করা',
      descEn: 'Solve 50 or more questions',
      earned: solved >= 50,
      progressLabel: `${Math.min(50, solved)}/50`,
    },
    {
      id: 'accuracy-ace',
      titleBn: 'নির্ভুল নিশানা',
      titleEn: 'Accuracy Ace',
      descBn: 'কমপক্ষে ১০টি প্রশ্নে ৮০%+ সঠিকতা',
      descEn: 'Achieve 80%+ accuracy over 10+ questions',
      earned: solved >= 10 && accuracy >= 80,
      progressLabel: solved >= 10 ? `${accuracy}%` : `${solved}/10 Q`,
    },
    {
      id: 'daily-completer',
      titleBn: 'দৈনিক লক্ষ্য জয়ী',
      titleEn: 'Daily Goal Completer',
      descBn: 'আজকের MCQ ও লেসন লক্ষ্য পূরণ করা',
      descEn: 'Complete today’s MCQ and lesson targets',
      earned: dailyDone,
      progressLabel: dailyDone ? '100%' : 'In progress',
    },
    {
      id: 'xp-500',
      titleBn: '৫০০ XP স্কলার',
      titleEn: '500 XP Scholar',
      descBn: 'মোট ৫০০ XP অর্জন করা',
      descEn: 'Reach 500 total XP',
      earned: xp >= 500,
      progressLabel: `${Math.min(500, xp)}/500`,
    },
    {
      id: 'exam-warrior',
      titleBn: 'মডেল টেস্ট যোদ্ধা',
      titleEn: 'Mock Exam Challenger',
      descBn: 'অন্তত ১টি মডেল টেস্ট বা কাস্টম পরীক্ষা সম্পন্ন করা',
      descEn: 'Complete at least 1 model or custom exam',
      earned: examCount >= 1,
      progressLabel: `${Math.min(1, examCount)}/1`,
    },
  ];
}
