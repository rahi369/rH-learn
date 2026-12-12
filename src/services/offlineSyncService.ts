import type {
  Chapter,
  Lesson,
  LibraryResource,
  McqQuestion,
  Subject,
} from '../types';

export interface OfflineQueueItem {
  id: string;
  type: 'attendance_checkin' | 'study_plan_toggle' | 'note_create' | 'practice_summary';
  payload: Record<string, unknown>;
  createdAtIso: string;
}

export interface OfflineStudyPack {
  classId: string;
  cachedAtIso: string;
  subjects: Subject[];
  chapters: Chapter[];
  lessons: Lesson[];
  resources: LibraryResource[];
  mcqs: McqQuestion[];
}

const QUEUE_KEY = 'rh_offline_sync_queue_v1';
const PACK_PREFIX = 'rh_offline_study_pack_v1:';

export function getOfflineQueue(): OfflineQueueItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineAction(
  type: OfflineQueueItem['type'],
  payload: Record<string, unknown>
): OfflineQueueItem {
  const item: OfflineQueueItem = {
    id: `off-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    payload,
    createdAtIso: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    const prev = getOfflineQueue();
    const next = [...prev, item].slice(-50);
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(next));
  }
  return item;
}

export function clearOfflineQueueIds(ids: string[]): void {
  if (typeof window === 'undefined' || ids.length === 0) return;
  const removeSet = new Set(ids);
  const next = getOfflineQueue().filter((item) => !removeSet.has(item.id));
  window.localStorage.setItem(QUEUE_KEY, JSON.stringify(next));
}

export function saveOfflineStudyPack(pack: OfflineStudyPack): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${PACK_PREFIX}${pack.classId}`, JSON.stringify(pack));
  } catch {
    // Ignore localStorage quota exceeded
  }
}

export function loadOfflineStudyPack(classId: string): OfflineStudyPack | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${PACK_PREFIX}${classId}`);
    if (!raw) return null;
    return JSON.parse(raw) as OfflineStudyPack;
  } catch {
    return null;
  }
}

export function listCachedOfflineClassIds(): string[] {
  if (typeof window === 'undefined') return [];
  const ids: string[] = [];
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith(PACK_PREFIX)) {
      ids.push(k.slice(PACK_PREFIX.length));
    }
  }
  return ids;
}
