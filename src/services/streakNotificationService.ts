import {
  createUserNotificationIdempotent,
  fetchMyLeaderboardProfile,
} from './firestoreService';

export interface DayActivityItem {
  isoDate: string;
  shortDayBn: string;
  shortDayEn: string;
  dayNumber: string;
  isToday: boolean;
  practiced: boolean;
}

const WEEKDAYS_BN = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function getTodayUtcIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getYesterdayUtcIso(): string {
  return new Date(Date.now() - 86400000).toISOString().slice(0, 10);
}

export function getLast7DaysActivity(activeDates: string[] = []): DayActivityItem[] {
  const dateSet = new Set(activeDates);
  const todayIso = getTodayUtcIso();
  const items: DayActivityItem[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const dt = new Date(Date.now() - offset * 86400000);
    const isoDate = dt.toISOString().slice(0, 10);
    const dayIdx = dt.getUTCDay();
    items.push({
      isoDate,
      shortDayBn: WEEKDAYS_BN[dayIdx],
      shortDayEn: WEEKDAYS_EN[dayIdx],
      dayNumber: String(dt.getUTCDate()),
      isToday: isoDate === todayIso,
      practiced: dateSet.has(isoDate),
    });
  }
  return items;
}

export function getMissedDaysCount(lastPracticeDate?: string): number {
  if (!lastPracticeDate) return 0;
  const todayMs = Date.parse(`${getTodayUtcIso()}T00:00:00Z`);
  const lastMs = Date.parse(`${lastPracticeDate}T00:00:00Z`);
  if (Number.isNaN(todayMs) || Number.isNaN(lastMs)) return 0;
  const diffDays = Math.round((todayMs - lastMs) / 86400000);
  return diffDays >= 2 ? diffDays - 1 : 0;
}

const STREAK_MILESTONES = [1, 2, 3, 5, 7, 10, 14, 21, 30, 50, 100];

function pickCuriousDailyPrompt(firstName: string, daySeed: number) {
  const prompts = [
    {
      title: `আচ্ছা ${firstName}, আজকের টার্গেট পূরণ হবে তো?`,
      message:
        'মাত্র ২ মিনিটের একটি র‍্যাপিড প্র্যাকটিস সেশন শুরু করো — আজকের ১ম চর্চাতেই তোমার দৈনিক স্ট্রিক সচল হয়ে যাবে!',
      linkTo: '/rapid-practice',
    },
    {
      title: 'জানো কি? প্রতিদিন ৫টি প্রশ্নই গড়ে দেয় বড় ব্যবধান!',
      message:
        'আজ বোর্ড প্রশ্নব্যাংক বা ফ্ল্যাশকার্ড ভল্ট থেকে একটি অধ্যায় ঝালাই করে নাও — বন্ধুরা ইতিমধ্যে XP বাড়াচ্ছে!',
      linkTo: '/flashcards',
    },
    {
      title: `${firstName}, ১v১ ব্যাটল ডুয়েল খেলতে প্রস্তুত?`,
      message:
        'একাই পড়তে একঘেয়ে লাগলে এখনই ব্যাটল রয়্যাল অ্যারেনায় বন্ধুদের সাথে লাইভ কুইজ ডুয়েল শুরু করো!',
      linkTo: '/battle',
    },
  ];
  return prompts[daySeed % prompts.length];
}

function pickCuriousMissedPrompt(firstName: string, missedDays: number, daySeed: number) {
  const prompts = [
    {
      title: `গত ${missedDays} দিন চর্চা মিস হয়েছে — আবার শুরু করবে নাকি?`,
      message: `${firstName}, একটা দিন বিরতি পড়তেই পারে! আজ ২ মিনিটের র‍্যাপিড ড্রিলে স্ট্রিক নতুন করে জ্বালিয়ে তোলো।`,
      linkTo: '/rapid-practice',
    },
    {
      title: 'তোমার প্র্যাকটিস ডেস্ক আজ তোমাকে খুঁজছে!',
      message: `গত ${missedDays} দিন তোমাকে বোর্ডে দেখা যায়নি ${firstName}। আজ মাত্র ৫টি কাস্টম MCQ সমাধান করে আত্মবিশ্বাস ফিরিয়ে আনো!`,
      linkTo: '/custom-exam',
    },
    {
      title: 'ছোট্ট একটি কামব্যাক চ্যালেঞ্জ নেবে?',
      message:
        'বোর্ড পরীক্ষার প্রস্তুতিতে ধারাবাহিকতাই আসল শক্তি। আজ একটি ফ্ল্যাশকার্ড ডেক বা র‍্যাপিড ড্রিল দিয়ে দারুণভাবে ফিরে এসো!',
      linkTo: '/rapid-practice',
    },
  ];
  return prompts[daySeed % prompts.length];
}

export async function triggerStreakMilestoneNotification(
  userId: string,
  streakDays: number,
  fullName?: string
): Promise<boolean> {
  if (!userId || !STREAK_MILESTONES.includes(streakDays)) return false;
  const today = getTodayUtcIso();
  const firstName = (fullName || 'শিক্ষার্থী').trim().split(' ')[0];
  return createUserNotificationIdempotent({
    id: `notif_${userId}_milestone_${streakDays}_${today}`,
    userId,
    type: 'streak_milestone',
    title: `অভিনন্দন ${firstName}! টানা ${streakDays} দিনের চর্চা স্ট্রিক!`,
    message:
      streakDays === 1
        ? 'দারুণ সূচনা! আজকের অনুশীলনের মাধ্যমে তোমার দৈনিক স্ট্রিক শুরু হলো। কাল ফিরে এসে এটি ২ দিনে উন্নীত করো।'
        : `অসাধারণ শৃঙ্খলা! তুমি টানা ${streakDays} দিন ধরে নিয়মিত HSC অনুশীলন চালিয়ে যাচ্ছ — এভাবেই এগিয়ে যাও!`,
    linkTo: '/leaderboard',
  });
}

export async function syncDailyStreakAndNotifications(
  userId: string,
  fullName?: string
): Promise<void> {
  if (!userId) return;
  try {
    const lb = await fetchMyLeaderboardProfile(userId).catch(() => null);
    const today = getTodayUtcIso();
    const yesterday = getYesterdayUtcIso();
    const firstName = (fullName || lb?.displayName || 'শিক্ষার্থী').trim().split(' ')[0];
    const daySeed = Math.floor(Date.now() / 86400000);

    if (lb && lb.lastPracticeDate && lb.lastPracticeDate < yesterday) {
      const missedDays = getMissedDaysCount(lb.lastPracticeDate);
      const chosen = pickCuriousMissedPrompt(firstName, Math.max(1, missedDays), daySeed);
      await createUserNotificationIdempotent({
        id: `notif_${userId}_missed_${today}`,
        userId,
        type: 'streak_missed',
        title: chosen.title,
        message: chosen.message,
        linkTo: chosen.linkTo,
      });
      return;
    }

    if (lb && lb.lastPracticeDate === today && STREAK_MILESTONES.includes(lb.streakDays)) {
      await triggerStreakMilestoneNotification(userId, lb.streakDays, firstName);
      return;
    }

    if (!lb || lb.lastPracticeDate !== today) {
      const chosen = pickCuriousDailyPrompt(firstName, daySeed);
      await createUserNotificationIdempotent({
        id: `notif_${userId}_daily_${today}`,
        userId,
        type: 'daily_challenge',
        title: chosen.title,
        message: chosen.message,
        linkTo: lb ? chosen.linkTo : '/custom-exam',
      });
    }
  } catch (err) {
    console.warn('Streak notification sync skipped:', err);
  }
}

export type BrowserNotificationResult = 'granted' | 'denied' | 'unsupported';

export async function requestBrowserStudyReminder(
  title: string,
  body: string
): Promise<BrowserNotificationResult> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  let perm = Notification.permission;
  if (perm === 'default') {
    perm = await Notification.requestPermission();
  }
  if (perm !== 'granted') {
    return 'denied';
  }
  try {
    new Notification(title, { body });
  } catch {
    // Ignore desktop notification constructor restrictions inside nested iframes
  }
  return 'granted';
}
