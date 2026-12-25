import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  DocumentData,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  QueryDocumentSnapshot,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  HSC_BOARD_QUESTIONS_PACK,
  HSC_CHAPTERS_PACK,
  HSC_CQS_PACK,
  HSC_EXAMS_PACK,
  HSC_LESSONS_PACK,
  HSC_MCQS_PACK,
  HSC_RESOURCES_PACK,
  HSC_SUBJECTS_PACK,
  HSC_TOPICS_PACK,
} from '../data/hscCurriculumPack';
import {
  ALL_CLASS_OPTIONS,
  SCHOOL_BOARD_QUESTIONS_PACK,
  SCHOOL_CHAPTERS_PACK,
  SCHOOL_CQS_PACK,
  SCHOOL_EXAMS_PACK,
  SCHOOL_LESSONS_PACK,
  SCHOOL_MCQS_PACK,
  SCHOOL_RESOURCES_PACK,
  SCHOOL_SUBJECTS_PACK,
  SCHOOL_TOPICS_PACK,
} from '../data/schoolCurriculumPack';
import {
  EXTRA_CURRICULUM_CHAPTERS,
  TEN_YEAR_BOARD_MCQS,
  TEN_YEAR_BOARD_QUESTIONS,
  TEN_YEAR_MODEL_EXAMS,
} from '../data/tenYearBoardMcqPack';
import {
  getExpandedBoardQuestionsPack,
  getExpandedCqsPack,
  getExpandedMcqsPack,
} from '../data/chapterBankExpansion';
import {
  CLASS10_BOOKS_PACK,
  CLASS10_CHAPTERS_PACK,
  CLASS10_EXAMS_PACK,
  CLASS10_TOPICS_PACK,
} from '../data/class10/class10BooksAndChapters';
import { CLASS10_VERIFIED_BOARD_QUESTIONS } from '../data/class10/class10VerifiedBoardQuestions';
import {
  CLASS10_ENGLISH_TASKS_PACK,
  DEFAULT_SSC_ENGLISH_BLUEPRINT,
} from '../data/class10/class10EnglishBank';
import {
  HSC2_BOOKS_PACK,
  HSC2_CHAPTERS_PACK,
  HSC2_EXAMS_PACK,
  HSC2_TOPICS_PACK,
} from '../data/hsc2/hsc2BooksAndChapters';
import {
  HSC2_BOARD_QUESTIONS_PACK,
  HSC2_CQS_PACK,
  HSC2_MCQS_PACK,
} from '../data/hsc2/hsc2QuestionBank';
import {
  DEFAULT_HSC2_ENGLISH_BLUEPRINT,
  HSC2_ENGLISH_TASKS_PACK,
} from '../data/hsc2/hsc2EnglishBank';
import {
  HSC2_LESSONS_PACK,
  HSC2_RESOURCES_PACK,
} from '../data/hsc2/hsc2LessonsAndResources';
import {
  DEFAULT_AI_ASSISTANT_CONFIG,
  DEFAULT_DEVELOPER_PROFILE,
} from '../data/developerProfile';
import {
  AcademicClass,
  AcademicClassId,
  AcademicGroup,
  AcademicYear,
  AdminRoleRecord,
  AdminRoleType,
  AiAssistantConfig,
  AppSettings,
  AssignmentSubmission,
  AttendanceLog,
  AuditLog,
  BoardQuestion,
  Book,
  Bookmark,
  CertificateRecord,
  Chapter,
  ClassChangeRequest,
  CommunityComment,
  CommunityGroupTag,
  CommunityPost,
  ContentReport,
  CqQuestion,
  CustomExamRecord,
  DailyTaskLog,
  DeveloperProfileConfig,
  DoubtPost,
  DoubtReply,
  EnglishBlueprintSection,
  EnglishExamBlueprint,
  EnglishPaperType,
  EnglishSectionType,
  EnglishTaskItem,
  Exam,
  ExamAttempt,
  ExamCategory,
  HscGroupId,
  LeaderboardProfile,
  Lesson,
  LibraryResource,
  McqQuestion,
  Notice,
  NotificationType,
  ParentLinkRecord,
  ParentSnapshot,
  PersonalNoteItem,
  PracticeSession,
  QuestionSourceBucket,
  QuestionTypeTag,
  ReferralRecord,
  ReportTargetType,
  SecurityLog,
  StudyGroupRoom,
  StudyPlanItem,
  Subject,
  SupportTicket,
  TeacherAssignment,
  Topic,
  UserClassProgress,
  UserNotification,
  UserProfile,
  VideoLesson,
} from '../types';

export interface PagedResult<T> {
  items: T[];
  lastDoc: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

export interface CqDraftRecord {
  id: string;
  userId: string;
  cqId: string;
  answerKa: string;
  answerKha: string;
  answerGa: string;
  answerGha: string;
  updatedAt: string;
}

export interface SubjectProgressRecord {
  id: string;
  userId: string;
  subjectId: string;
  totalAttempted: number;
  totalCorrect: number;
  wrongQuestionIds: string[];
  updatedAt: string;
}

function toIso(val: unknown): string {
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return typeof val === 'string' ? val : '';
}

function makeSlugId(prefix: string, raw?: string): string {
  const clean = (raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const rand = Math.random().toString(36).slice(2, 8);
  return clean ? `${prefix}-${clean}-${rand}` : `${prefix}-${Date.now()}-${rand}`;
}

export async function logAdminAudit(params: {
  actorUid: string;
  actorEmail: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
}) {
  const path = 'audit_logs';
  try {
    await addDoc(collection(db, path), {
      actorUid: params.actorUid,
      actorEmail: params.actorEmail.slice(0, 180),
      action: params.action.slice(0, 100),
      targetCollection: params.targetCollection.slice(0, 80),
      targetId: params.targetId.slice(0, 128),
      summary: params.summary.slice(0, 600),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// -----------------------------------------------------------------------------
// Curriculum & Public Content Queries
// -----------------------------------------------------------------------------

export async function fetchClasses(includeInactive = false): Promise<AcademicClass[]> {
  const path = 'classes';
  try {
    const q = includeInactive
      ? query(collection(db, path), limit(50))
      : query(collection(db, path), where('isActive', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          levelId: x.levelId,
          nameBn: x.nameBn,
          nameEn: x.nameEn,
          order: x.order ?? 1,
          isActive: Boolean(x.isActive),
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        } as AcademicClass;
      })
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchGroups(includeInactive = false): Promise<AcademicGroup[]> {
  const path = 'groups';
  try {
    const q = includeInactive
      ? query(collection(db, path), limit(20))
      : query(collection(db, path), where('isActive', '==', true), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id as HscGroupId,
        classIds: Array.isArray(x.classIds) ? x.classIds : [],
        nameBn: x.nameBn,
        nameEn: x.nameEn,
        descriptionBn: x.descriptionBn || '',
        descriptionEn: x.descriptionEn || '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSubjects(includeDrafts = false): Promise<Subject[]> {
  const path = 'subjects';
  try {
    const q = includeDrafts
      ? query(collection(db, path), limit(300))
      : query(collection(db, path), where('isPublished', '==', true), limit(300));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        classId: x.classId,
        groupIds: Array.isArray(x.groupIds) ? x.groupIds : [],
        code: x.code,
        nameBn: x.nameBn,
        nameEn: x.nameEn,
        isCompulsory: Boolean(x.isCompulsory),
        isOptional: Boolean(x.isOptional),
        paper: x.paper || 'Single',
        chapterCount: x.chapterCount ?? 0,
        isPublished: Boolean(x.isPublished),
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      } as Subject;
    });

    if (!includeDrafts) {
      const seen = new Set(items.map((s) => s.id));
      for (const s of [...HSC_SUBJECTS_PACK, ...SCHOOL_SUBJECTS_PACK]) {
        if (s.isPublished && !seen.has(s.id)) {
          items.push({ ...s, createdAt: '', updatedAt: '' });
          seen.add(s.id);
        }
      }
    }

    return items.sort((a, b) => a.code.localeCompare(b.code));
  } catch (error) {
    if (!includeDrafts) {
      return [...HSC_SUBJECTS_PACK, ...SCHOOL_SUBJECTS_PACK]
        .filter((s) => s.isPublished)
        .map((s) => ({ ...s, createdAt: '', updatedAt: '' }))
        .sort((a, b) => a.code.localeCompare(b.code));
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchBooks(
  filters?: { classId?: string; subjectId?: string; groupId?: HscGroupId },
  includeDrafts = false
): Promise<Book[]> {
  const path = 'books';
  const matchPack = (b: Omit<Book, 'createdAt' | 'updatedAt'>) => {
    if (!includeDrafts && !b.isPublished) return false;
    if (filters?.classId && b.classId !== filters.classId) return false;
    if (filters?.subjectId && b.subjectId !== filters.subjectId) return false;
    if (filters?.groupId && filters.groupId !== 'general' && !b.groupIds.includes(filters.groupId)) {
      return false;
    }
    return true;
  };
  try {
    const constraints = [];
    if (!includeDrafts) constraints.push(where('isPublished', '==', true));
    if (filters?.classId) constraints.push(where('classId', '==', filters.classId));
    if (filters?.subjectId) constraints.push(where('subjectId', '==', filters.subjectId));
    constraints.push(limit(200));
    const snap = await getDocs(query(collection(db, path), ...constraints));
    const items = snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        classId: x.classId,
        subjectId: x.subjectId,
        groupIds: Array.isArray(x.groupIds) ? x.groupIds : [],
        paper: x.paper || 'Single',
        code: x.code || '',
        titleBn: x.titleBn,
        titleEn: x.titleEn,
        publisher: x.publisher || 'NCTB',
        order: x.order ?? 1,
        isPublished: Boolean(x.isPublished),
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      } as Book;
    });
    if (!includeDrafts) {
      const seen = new Set(items.map((b) => b.id));
      for (const b of [...CLASS10_BOOKS_PACK, ...HSC2_BOOKS_PACK]) {
        if (matchPack(b) && !seen.has(b.id)) {
          items.push({ ...b, createdAt: '', updatedAt: '' });
          seen.add(b.id);
        }
      }
    }
    return items
      .filter((b) => !filters?.groupId || filters.groupId === 'general' || b.groupIds.includes(filters.groupId))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    if (!includeDrafts) {
      return [...CLASS10_BOOKS_PACK, ...HSC2_BOOKS_PACK]
        .filter(matchPack)
        .map((b) => ({ ...b, createdAt: '', updatedAt: '' }))
        .sort((a, b) => a.order - b.order);
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchChapters(subjectId?: string, includeDrafts = false): Promise<Chapter[]> {
  const path = 'chapters';
  const mergedPack = [
    ...HSC_CHAPTERS_PACK,
    ...HSC2_CHAPTERS_PACK,
    ...CLASS10_CHAPTERS_PACK,
    ...SCHOOL_CHAPTERS_PACK,
    ...EXTRA_CURRICULUM_CHAPTERS,
  ];
  try {
    const constraints = [];
    if (!includeDrafts) constraints.push(where('isPublished', '==', true));
    if (subjectId) constraints.push(where('subjectId', '==', subjectId));
    constraints.push(limit(subjectId ? 200 : 1200));
    const snap = await getDocs(query(collection(db, path), ...constraints));
    const items = snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        subjectId: x.subjectId,
        bookId: x.bookId || '',
        order: x.order ?? 1,
        titleBn: x.titleBn,
        titleEn: x.titleEn,
        summaryBn: x.summaryBn || '',
        summaryEn: x.summaryEn || '',
        isPublished: Boolean(x.isPublished),
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      } as Chapter;
    });

    if (!includeDrafts) {
      const seen = new Set(items.map((c) => c.id));
      for (const c of mergedPack) {
        if (c.isPublished && (!subjectId || c.subjectId === subjectId) && !seen.has(c.id)) {
          items.push({ ...c, createdAt: '', updatedAt: '' });
          seen.add(c.id);
        }
      }
    }

    return items.sort((a, b) => a.order - b.order);
  } catch (error) {
    if (!includeDrafts) {
      const seen = new Set<string>();
      const fallback: Chapter[] = [];
      for (const c of mergedPack) {
        if (c.isPublished && (!subjectId || c.subjectId === subjectId) && !seen.has(c.id)) {
          seen.add(c.id);
          fallback.push({ ...c, createdAt: '', updatedAt: '' });
        }
      }
      return fallback.sort((a, b) => a.order - b.order);
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchTopics(chapterId?: string, includeDrafts = false): Promise<Topic[]> {
  const path = 'topics';
  try {
    const constraints = [];
    if (!includeDrafts) constraints.push(where('isPublished', '==', true));
    if (chapterId) constraints.push(where('chapterId', '==', chapterId));
    constraints.push(limit(chapterId ? 200 : 800));
    const snap = await getDocs(query(collection(db, path), ...constraints));
    const items = snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        subjectId: x.subjectId,
        chapterId: x.chapterId,
        bookId: x.bookId || '',
        unitLabel: x.unitLabel || '',
        order: x.order ?? 1,
        titleBn: x.titleBn,
        titleEn: x.titleEn,
        isPublished: x.isPublished !== false,
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      } as Topic;
    });
    if (!includeDrafts) {
      const seen = new Set(items.map((t) => t.id));
      for (const tp of [...CLASS10_TOPICS_PACK, ...HSC2_TOPICS_PACK]) {
        if (tp.isPublished && (!chapterId || tp.chapterId === chapterId) && !seen.has(tp.id)) {
          items.push({ ...tp, createdAt: '', updatedAt: '' });
          seen.add(tp.id);
        }
      }
    }
    return items.sort((a, b) => a.order - b.order);
  } catch (error) {
    if (!includeDrafts) {
      return [...CLASS10_TOPICS_PACK, ...HSC2_TOPICS_PACK]
        .filter((tp) => tp.isPublished && (!chapterId || tp.chapterId === chapterId))
        .map((tp) => ({ ...tp, createdAt: '', updatedAt: '' }))
        .sort((a, b) => a.order - b.order);
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function hydrateMcqDoc(d: QueryDocumentSnapshot<DocumentData>): McqQuestion {
  const x = d.data();
  return {
    id: d.id,
    questionText: x.questionText,
    options: x.options as [string, string, string, string],
    correctIndex: x.correctIndex,
    explanation: x.explanation || '',
    wrongOptionReasons: Array.isArray(x.wrongOptionReasons) && x.wrongOptionReasons.length === 4
      ? (x.wrongOptionReasons as [string, string, string, string])
      : undefined,
    formulaHint: x.formulaHint || undefined,
    questionTypeTag: (x.questionTypeTag as QuestionTypeTag) || undefined,
    sourceCategory: (x.sourceCategory as QuestionSourceBucket) || undefined,
    subjectId: x.subjectId,
    chapterId: x.chapterId,
    bookId: x.bookId || undefined,
    topicId: x.topicId || '',
    classId: x.classId || '',
    difficulty: x.difficulty,
    source: x.source,
    verificationStatus: x.verificationStatus,
    isPublished: Boolean(x.isPublished),
    createdAt: toIso(x.createdAt),
    updatedAt: toIso(x.updatedAt),
  };
}

async function loadClass10McqsForFilter(filters?: {
  subjectId?: string;
  chapterId?: string;
  classId?: string;
}): Promise<McqQuestion[]> {
  const isC10Chapter = Boolean(filters?.chapterId?.startsWith('c10-'));
  const isC10Subject = Boolean(filters?.subjectId?.startsWith('c10-'));
  const isC10Class = filters?.classId === 'class-10';
  const noScope = !filters?.chapterId && !filters?.subjectId && !filters?.classId;
  if (!isC10Chapter && !isC10Subject && !isC10Class && !noScope) return [];

  const gen = await import('../data/class10/class10QuestionGenerator');
  if (isC10Chapter && filters?.chapterId) {
    return gen.getClass10ChapterMcqs(filters.chapterId);
  }
  if (isC10Subject && filters?.subjectId) {
    return gen.getClass10SubjectMcqs(filters.subjectId);
  }
  return gen.getClass10AllSummaryMcqs(isC10Class ? 6 : 3);
}

export async function fetchMcqQuestions(filters?: {
  subjectId?: string;
  chapterId?: string;
  classId?: string;
  includeDrafts?: boolean;
}): Promise<McqQuestion[]> {
  const path = 'questions';
  const packMcqs = [...HSC2_MCQS_PACK, ...getExpandedMcqsPack()];
  try {
    const constraints = [];
    if (!filters?.includeDrafts) constraints.push(where('isPublished', '==', true));
    if (filters?.subjectId) constraints.push(where('subjectId', '==', filters.subjectId));
    if (filters?.chapterId) constraints.push(where('chapterId', '==', filters.chapterId));
    constraints.push(limit(filters?.subjectId || filters?.chapterId ? 600 : 2500));
    const [snap, c10Mcqs] = await Promise.all([
      getDocs(query(collection(db, path), ...constraints)),
      !filters?.includeDrafts ? loadClass10McqsForFilter(filters) : Promise.resolve([]),
    ]);
    const items = snap.docs.map(hydrateMcqDoc);

    if (!filters?.includeDrafts) {
      const seen = new Set(items.map((q) => q.id));
      for (const q of c10Mcqs) {
        if (!seen.has(q.id)) {
          items.push(q);
          seen.add(q.id);
        }
      }
      for (const q of packMcqs) {
        if (!q.isPublished) continue;
        if (filters?.subjectId && q.subjectId !== filters.subjectId) continue;
        if (filters?.chapterId && q.chapterId !== filters.chapterId) continue;
        if (filters?.classId && q.classId && q.classId !== filters.classId) continue;
        if (!seen.has(q.id)) {
          items.push({ ...q, createdAt: '', updatedAt: '' });
          seen.add(q.id);
        }
      }
    }

    return items;
  } catch (error) {
    if (!filters?.includeDrafts) {
      const c10Mcqs = await loadClass10McqsForFilter(filters);
      const seen = new Set(c10Mcqs.map((q) => q.id));
      const legacy = packMcqs
        .filter((q) => {
          if (!q.isPublished || seen.has(q.id)) return false;
          if (filters?.subjectId && q.subjectId !== filters.subjectId) return false;
          if (filters?.chapterId && q.chapterId !== filters.chapterId) return false;
          if (filters?.classId && q.classId && q.classId !== filters.classId) return false;
          return true;
        })
        .map((q) => ({ ...q, createdAt: '', updatedAt: '' }));
      return [...c10Mcqs, ...legacy];
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMcqQuestionsByIds(ids: string[]): Promise<McqQuestion[]> {
  if (!ids.length) return [];
  const resolved = new Map<string, McqQuestion>();

  // 1. Resolve deterministic Class 10 IDs cleanly via lazy generator
  if (ids.some((id) => id.startsWith('c10q-'))) {
    const gen = await import('../data/class10/class10QuestionGenerator');
    for (const q of gen.getClass10McqsByIds(ids)) {
      resolved.set(q.id, q);
    }
  }

  // 2. Check legacy/expanded packs
  if (resolved.size < ids.length) {
    const packMcqs = [...HSC2_MCQS_PACK, ...getExpandedMcqsPack()];
    const needed = new Set(ids.filter((id) => !resolved.has(id)));
    for (const q of packMcqs) {
      if (needed.has(q.id)) {
        resolved.set(q.id, { ...q, createdAt: '', updatedAt: '' });
        needed.delete(q.id);
        if (needed.size === 0) break;
      }
    }
  }

  // 3. Fetch any remaining custom Firestore question documents individually
  const missing = ids.filter((id) => !resolved.has(id));
  if (missing.length > 0) {
    await Promise.all(
      missing.slice(0, 100).map(async (id) => {
        try {
          const snap = await getDoc(doc(db, 'questions', id));
          if (snap.exists()) {
            const x = snap.data();
            resolved.set(snap.id, {
              id: snap.id,
              questionText: x.questionText,
              options: x.options as [string, string, string, string],
              correctIndex: x.correctIndex,
              explanation: x.explanation || '',
              wrongOptionReasons:
                Array.isArray(x.wrongOptionReasons) && x.wrongOptionReasons.length === 4
                  ? (x.wrongOptionReasons as [string, string, string, string])
                  : undefined,
              formulaHint: x.formulaHint || undefined,
              questionTypeTag: x.questionTypeTag || undefined,
              sourceCategory: x.sourceCategory || undefined,
              subjectId: x.subjectId,
              chapterId: x.chapterId,
              bookId: x.bookId || undefined,
              topicId: x.topicId || '',
              classId: x.classId || '',
              difficulty: x.difficulty,
              source: x.source,
              verificationStatus: x.verificationStatus,
              isPublished: Boolean(x.isPublished),
              createdAt: toIso(x.createdAt),
              updatedAt: toIso(x.updatedAt),
            });
          }
        } catch {
          // Ignore deleted or unreadable question ref
        }
      })
    );
  }

  return ids.map((id) => resolved.get(id)).filter((q): q is McqQuestion => Boolean(q));
}

export async function fetchMcqQuestionsPage(params: {
  subjectId?: string;
  chapterId?: string;
  pageSize?: number;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
  includeDrafts?: boolean;
}): Promise<PagedResult<McqQuestion>> {
  const path = 'questions';
  const pageSize = Math.max(10, Math.min(100, params.pageSize || 30));
  try {
    const constraints = [];
    if (!params.includeDrafts) constraints.push(where('isPublished', '==', true));
    if (params.subjectId) constraints.push(where('subjectId', '==', params.subjectId));
    if (params.chapterId) constraints.push(where('chapterId', '==', params.chapterId));
    if (params.cursor) constraints.push(startAfter(params.cursor));
    constraints.push(limit(pageSize + 1));

    const snap = await getDocs(query(collection(db, path), ...constraints));
    const hasMore = snap.docs.length > pageSize;
    const docs = hasMore ? snap.docs.slice(0, pageSize) : snap.docs;
    return {
      items: docs.map(hydrateMcqDoc),
      lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
      hasMore,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function hydrateCqDoc(d: QueryDocumentSnapshot<DocumentData>): CqQuestion {
  const x = d.data();
  return {
    id: d.id,
    stem: x.stem,
    partKa: x.partKa,
    partKha: x.partKha,
    partGa: x.partGa,
    partGha: x.partGha,
    modelAnswerKa: x.modelAnswerKa,
    modelAnswerKha: x.modelAnswerKha,
    modelAnswerGa: x.modelAnswerGa,
    modelAnswerGha: x.modelAnswerGha,
    markingGuideline: x.markingGuideline,
    marksBreakdown: Array.isArray(x.marksBreakdown) && x.marksBreakdown.length === 4
      ? (x.marksBreakdown as [number, number, number, number])
      : [1, 2, 3, 4],
    writingGuidelines: x.writingGuidelines || undefined,
    rubricCriteria: Array.isArray(x.rubricCriteria) ? x.rubricCriteria : undefined,
    subjectId: x.subjectId,
    chapterId: x.chapterId,
    bookId: x.bookId || undefined,
    classId: x.classId || '',
    source: x.source,
    sourceCategory: (x.sourceCategory as QuestionSourceBucket) || undefined,
    verificationStatus: x.verificationStatus,
    isPublished: Boolean(x.isPublished),
    createdAt: toIso(x.createdAt),
    updatedAt: toIso(x.updatedAt),
  };
}

async function loadClass10CqsForFilter(filters?: {
  subjectId?: string;
  chapterId?: string;
  classId?: string;
}): Promise<CqQuestion[]> {
  const isC10Chapter = Boolean(filters?.chapterId?.startsWith('c10-'));
  const isC10Subject = Boolean(filters?.subjectId?.startsWith('c10-'));
  const isC10Class = filters?.classId === 'class-10';
  const noScope = !filters?.chapterId && !filters?.subjectId && !filters?.classId;
  if (!isC10Chapter && !isC10Subject && !isC10Class && !noScope) return [];

  const gen = await import('../data/class10/class10QuestionGenerator');
  if (isC10Chapter && filters?.chapterId) {
    return gen.getClass10ChapterCqs(filters.chapterId);
  }
  if (isC10Subject && filters?.subjectId) {
    return gen.getClass10SubjectCqs(filters.subjectId);
  }
  return gen.getClass10AllSummaryCqs(2);
}

export async function fetchCqQuestions(filters?: {
  subjectId?: string;
  chapterId?: string;
  classId?: string;
  includeDrafts?: boolean;
}): Promise<CqQuestion[]> {
  const path = 'cq_questions';
  const packCqs = [...HSC2_CQS_PACK, ...getExpandedCqsPack()];
  try {
    const constraints = [];
    if (!filters?.includeDrafts) constraints.push(where('isPublished', '==', true));
    if (filters?.subjectId) constraints.push(where('subjectId', '==', filters.subjectId));
    if (filters?.chapterId) constraints.push(where('chapterId', '==', filters.chapterId));
    constraints.push(limit(filters?.subjectId || filters?.chapterId ? 250 : 1800));
    const [snap, c10Cqs] = await Promise.all([
      getDocs(query(collection(db, path), ...constraints)),
      !filters?.includeDrafts ? loadClass10CqsForFilter(filters) : Promise.resolve([]),
    ]);
    const items = snap.docs.map(hydrateCqDoc);

    if (!filters?.includeDrafts) {
      const seen = new Set(items.map((c) => c.id));
      for (const c of c10Cqs) {
        if (!seen.has(c.id)) {
          items.push(c);
          seen.add(c.id);
        }
      }
      for (const c of packCqs) {
        if (!c.isPublished) continue;
        if (filters?.subjectId && c.subjectId !== filters.subjectId) continue;
        if (filters?.chapterId && c.chapterId !== filters.chapterId) continue;
        if (filters?.classId && c.classId && c.classId !== filters.classId) continue;
        if (!seen.has(c.id)) {
          items.push({ ...c, createdAt: '', updatedAt: '' });
          seen.add(c.id);
        }
      }
    }

    return items;
  } catch (error) {
    if (!filters?.includeDrafts) {
      const c10Cqs = await loadClass10CqsForFilter(filters);
      const seen = new Set(c10Cqs.map((c) => c.id));
      const legacy = packCqs
        .filter((c) => {
          if (!c.isPublished || seen.has(c.id)) return false;
          if (filters?.subjectId && c.subjectId !== filters.subjectId) return false;
          if (filters?.chapterId && c.chapterId !== filters.chapterId) return false;
          if (filters?.classId && c.classId && c.classId !== filters.classId) return false;
          return true;
        })
        .map((c) => ({ ...c, createdAt: '', updatedAt: '' }));
      return [...c10Cqs, ...legacy];
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchCqQuestionsPage(params: {
  subjectId?: string;
  chapterId?: string;
  pageSize?: number;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
  includeDrafts?: boolean;
}): Promise<PagedResult<CqQuestion>> {
  const path = 'cq_questions';
  const pageSize = Math.max(10, Math.min(100, params.pageSize || 25));
  try {
    const constraints = [];
    if (!params.includeDrafts) constraints.push(where('isPublished', '==', true));
    if (params.subjectId) constraints.push(where('subjectId', '==', params.subjectId));
    if (params.chapterId) constraints.push(where('chapterId', '==', params.chapterId));
    if (params.cursor) constraints.push(startAfter(params.cursor));
    constraints.push(limit(pageSize + 1));

    const snap = await getDocs(query(collection(db, path), ...constraints));
    const hasMore = snap.docs.length > pageSize;
    const docs = hasMore ? snap.docs.slice(0, pageSize) : snap.docs;
    return {
      items: docs.map(hydrateCqDoc),
      lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
      hasMore,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function hydrateBoardQuestionDoc(d: QueryDocumentSnapshot<DocumentData>): BoardQuestion {
  const x = d.data();
  return {
    id: d.id,
    board: x.board,
    year: x.year,
    classId: x.classId || '',
    groupId: x.groupId,
    subjectId: x.subjectId,
    chapterId: x.chapterId || '',
    topicId: x.topicId || undefined,
    unitLabel: x.unitLabel || undefined,
    questionType: x.questionType,
    content: x.content,
    source: x.source,
    sourceCategory: (x.sourceCategory as QuestionSourceBucket) || undefined,
    verificationStatus: x.verificationStatus,
    isPublished: x.isPublished !== false,
    createdAt: toIso(x.createdAt),
  };
}

export async function fetchBoardQuestions(
  includeDrafts = false,
  filters?: {
    subjectId?: string;
    chapterId?: string;
    board?: string;
    year?: number;
    classId?: string;
    questionType?: 'mcq' | 'cq';
    verifiedOnly?: boolean;
  }
): Promise<BoardQuestion[]> {
  const path = 'board_questions';
  const packBoardQs = [
    ...CLASS10_VERIFIED_BOARD_QUESTIONS,
    ...HSC2_BOARD_QUESTIONS_PACK,
    ...getExpandedBoardQuestionsPack(),
  ];
  try {
    const constraints = [];
    if (!includeDrafts) constraints.push(where('isPublished', '==', true));
    if (filters?.subjectId) constraints.push(where('subjectId', '==', filters.subjectId));
    if (filters?.chapterId) constraints.push(where('chapterId', '==', filters.chapterId));
    if (filters?.board) constraints.push(where('board', '==', filters.board));
    if (filters?.year) constraints.push(where('year', '==', filters.year));
    constraints.push(limit(filters?.subjectId ? 500 : 2500));
    const snap = await getDocs(query(collection(db, path), ...constraints));
    const items = snap.docs.map(hydrateBoardQuestionDoc);

    if (!includeDrafts) {
      const seen = new Set(items.map((b) => b.id));
      for (const b of packBoardQs) {
        if (b.isPublished === false) continue;
        if (filters?.subjectId && b.subjectId !== filters.subjectId) continue;
        if (filters?.chapterId && b.chapterId !== filters.chapterId) continue;
        if (filters?.board && b.board !== filters.board) continue;
        if (filters?.year && b.year !== filters.year) continue;
        if (!seen.has(b.id)) {
          items.push({ ...b, createdAt: 'createdAt' in b ? (b.createdAt || '') : '' });
          seen.add(b.id);
        }
      }
    }

    return items.filter((b) => {
      if (filters?.classId && b.classId && b.classId !== filters.classId) return false;
      if (filters?.questionType && b.questionType !== filters.questionType) return false;
      if (filters?.verifiedOnly && b.verificationStatus !== 'verified') return false;
      return true;
    });
  } catch (error) {
    if (!includeDrafts) {
      return packBoardQs
        .filter((b) => {
          if (b.isPublished === false) return false;
          if (filters?.subjectId && b.subjectId !== filters.subjectId) return false;
          if (filters?.chapterId && b.chapterId !== filters.chapterId) return false;
          if (filters?.board && b.board !== filters.board) return false;
          if (filters?.year && b.year !== filters.year) return false;
          if (filters?.classId && b.classId && b.classId !== filters.classId) return false;
          if (filters?.questionType && b.questionType !== filters.questionType) return false;
          if (filters?.verifiedOnly && b.verificationStatus !== 'verified') return false;
          return true;
        })
        .map((b) => ({ ...b, createdAt: 'createdAt' in b ? (b.createdAt || '') : '' }));
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchBoardQuestionsPage(params: {
  subjectId?: string;
  board?: string;
  year?: number;
  pageSize?: number;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
  includeDrafts?: boolean;
}): Promise<PagedResult<BoardQuestion>> {
  const path = 'board_questions';
  const pageSize = Math.max(10, Math.min(100, params.pageSize || 30));
  try {
    const constraints = [];
    if (!params.includeDrafts) constraints.push(where('isPublished', '==', true));
    if (params.subjectId) constraints.push(where('subjectId', '==', params.subjectId));
    if (params.board) constraints.push(where('board', '==', params.board));
    if (params.year) constraints.push(where('year', '==', params.year));
    if (params.cursor) constraints.push(startAfter(params.cursor));
    constraints.push(limit(pageSize + 1));

    const snap = await getDocs(query(collection(db, path), ...constraints));
    const hasMore = snap.docs.length > pageSize;
    const docs = hasMore ? snap.docs.slice(0, pageSize) : snap.docs;
    return {
      items: docs.map(hydrateBoardQuestionDoc),
      lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
      hasMore,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchExams(includeDrafts = false): Promise<Exam[]> {
  const path = 'exams';
  const packExams = [
    ...CLASS10_EXAMS_PACK,
    ...HSC_EXAMS_PACK,
    ...HSC2_EXAMS_PACK,
    ...SCHOOL_EXAMS_PACK,
    ...TEN_YEAR_MODEL_EXAMS,
  ];
  try {
    const q = includeDrafts
      ? query(collection(db, path), limit(400))
      : query(collection(db, path), where('isPublished', '==', true), limit(400));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        title: x.title,
        instructions: x.instructions || '',
        subjectId: x.subjectId,
        classId: x.classId || '',
        groupId: x.groupId,
        examCategory: (x.examCategory as ExamCategory) || 'subject',
        questionIds: Array.isArray(x.questionIds) ? x.questionIds : [],
        durationMinutes: x.durationMinutes,
        totalMarks: x.totalMarks,
        negativeMarkingPerWrong: x.negativeMarkingPerWrong ?? 0,
        availableFrom: x.availableFrom,
        availableUntil: x.availableUntil,
        resultReleaseAt: x.resultReleaseAt,
        isPublished: Boolean(x.isPublished),
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      } as Exam;
    });

    if (!includeDrafts) {
      const seen = new Set(items.map((e) => e.id));
      for (const ex of packExams) {
        if (ex.isPublished && !seen.has(ex.id)) {
          items.push({
            ...ex,
            examCategory: ('examCategory' in ex ? ex.examCategory : 'subject') as ExamCategory,
            createdAt: '',
            updatedAt: '',
          });
          seen.add(ex.id);
        }
      }
    }

    return items;
  } catch (error) {
    if (!includeDrafts) {
      return packExams
        .filter((ex) => ex.isPublished)
        .map((ex) => ({
          ...ex,
          examCategory: ('examCategory' in ex ? ex.examCategory : 'subject') as ExamCategory,
          createdAt: '',
          updatedAt: '',
        }));
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchNotices(includeDrafts = false): Promise<Notice[]> {
  const path = 'notices';
  try {
    const q = includeDrafts
      ? query(collection(db, path), limit(50))
      : query(collection(db, path), where('isPublished', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          title: x.title,
          body: x.body,
          category: x.category,
          isPublished: Boolean(x.isPublished),
          publishedAt: x.publishedAt,
          createdBy: x.createdBy,
        } as Notice;
      })
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// -----------------------------------------------------------------------------
// Student-Scoped Data Operations
// -----------------------------------------------------------------------------

export async function fetchUserBookmarks(userId: string): Promise<Bookmark[]> {
  const path = 'bookmarks';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('userId', '==', userId), limit(200))
    );
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        userId: x.userId,
        questionId: x.questionId,
        questionType: x.questionType,
        subjectId: x.subjectId,
        chapterId: x.chapterId || '',
        createdAt: toIso(x.createdAt),
      } as Bookmark;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleBookmark(params: {
  userId: string;
  questionId: string;
  questionType: 'mcq' | 'cq' | 'board';
  subjectId: string;
  chapterId?: string;
}): Promise<boolean> {
  const docId = `${params.userId}_${params.questionType}_${params.questionId}`;
  const path = `bookmarks/${docId}`;
  try {
    const existingSnap = await getDoc(doc(db, 'bookmarks', docId));
    if (existingSnap.exists()) {
      await deleteDoc(doc(db, 'bookmarks', docId));
      return false;
    } else {
      await setDoc(doc(db, 'bookmarks', docId), {
        userId: params.userId,
        questionId: params.questionId,
        questionType: params.questionType,
        subjectId: params.subjectId,
        chapterId: (params.chapterId || '').slice(0, 64),
        createdAt: serverTimestamp(),
      });
      return true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function savePracticeResult(params: {
  userId: string;
  subjectId: string;
  chapterId?: string;
  mode: 'random' | 'sequential' | 'wrong_review';
  totalQuestions: number;
  correctCount: number;
  wrongQuestionIds: string[];
  resolvedQuestionIds?: string[];
}) {
  const sessionPath = 'practice_sessions';
  try {
    await addDoc(collection(db, sessionPath), {
      userId: params.userId,
      subjectId: params.subjectId,
      chapterId: (params.chapterId || '').slice(0, 64),
      mode: params.mode,
      totalQuestions: params.totalQuestions,
      correctCount: params.correctCount,
      wrongQuestionIds: params.wrongQuestionIds.slice(0, 200),
      completedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, sessionPath);
  }

  const progId = `${params.userId}_${params.subjectId}`;
  const progPath = `progress/${progId}`;
  try {
    const ref = doc(db, 'progress', progId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const prev = snap.data();
      const prevWrong: string[] = Array.isArray(prev.wrongQuestionIds) ? prev.wrongQuestionIds : [];
      const resolvedSet = new Set(params.resolvedQuestionIds || []);
      const mergedWrong = Array.from(
        new Set([...prevWrong.filter((id) => !resolvedSet.has(id)), ...params.wrongQuestionIds])
      ).slice(0, 500);
      await updateDoc(ref, {
        totalAttempted: (prev.totalAttempted || 0) + params.totalQuestions,
        totalCorrect: (prev.totalCorrect || 0) + params.correctCount,
        wrongQuestionIds: mergedWrong,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: params.userId,
        subjectId: params.subjectId,
        totalAttempted: params.totalQuestions,
        totalCorrect: params.correctCount,
        wrongQuestionIds: params.wrongQuestionIds.slice(0, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, progPath);
  }

  // Non-blocking XP & daily streak update
  await recordStudyActivityXpAndStreak({
    userId: params.userId,
    solvedCount: params.totalQuestions,
    correctCount: params.correctCount,
    xpEarned: params.correctCount * 10 + Math.max(2, params.totalQuestions - params.correctCount) * 2,
  });
}

export async function fetchPracticeSessions(userId: string): Promise<PracticeSession[]> {
  const path = 'practice_sessions';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('userId', '==', userId), limit(100))
    );
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          userId: x.userId,
          subjectId: x.subjectId,
          chapterId: x.chapterId || '',
          mode: x.mode,
          totalQuestions: x.totalQuestions,
          correctCount: x.correctCount,
          wrongQuestionIds: Array.isArray(x.wrongQuestionIds) ? x.wrongQuestionIds : [],
          completedAt: toIso(x.completedAt),
        } as PracticeSession;
      })
      .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSubjectProgress(userId: string): Promise<SubjectProgressRecord[]> {
  const path = 'progress';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('userId', '==', userId), limit(50))
    );
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        userId: x.userId,
        subjectId: x.subjectId,
        totalAttempted: x.totalAttempted || 0,
        totalCorrect: x.totalCorrect || 0,
        wrongQuestionIds: Array.isArray(x.wrongQuestionIds) ? x.wrongQuestionIds : [],
        updatedAt: toIso(x.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchCqDraft(userId: string, cqId: string): Promise<CqDraftRecord | null> {
  const draftId = `${cqId}_${userId}`;
  const path = `cq_drafts/${draftId}`;
  try {
    const snap = await getDoc(doc(db, 'cq_drafts', draftId));
    if (!snap.exists()) return null;
    const x = snap.data();
    return {
      id: snap.id,
      userId: x.userId,
      cqId: x.cqId,
      answerKa: x.answerKa || '',
      answerKha: x.answerKha || '',
      answerGa: x.answerGa || '',
      answerGha: x.answerGha || '',
      updatedAt: toIso(x.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCqDraft(params: {
  userId: string;
  cqId: string;
  answerKa: string;
  answerKha: string;
  answerGa: string;
  answerGha: string;
}) {
  const draftId = `${params.cqId}_${params.userId}`;
  const path = `cq_drafts/${draftId}`;
  try {
    const ref = doc(db, 'cq_drafts', draftId);
    const snap = await getDoc(ref);
    const payload = {
      answerKa: params.answerKa.slice(0, 2000),
      answerKha: params.answerKha.slice(0, 3000),
      answerGa: params.answerGa.slice(0, 5000),
      answerGha: params.answerGha.slice(0, 6000),
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, {
        userId: params.userId,
        cqId: params.cqId,
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// -----------------------------------------------------------------------------
// Model Test Attempts (Deterministic Deduplication + Terminal State Lock)
// -----------------------------------------------------------------------------

export async function fetchUserExamAttempts(userId: string): Promise<ExamAttempt[]> {
  const path = 'exam_attempts';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('userId', '==', userId), limit(100))
    );
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        examId: x.examId,
        userId: x.userId,
        answers: (x.answers as Record<string, number>) || {},
        markedForReview: Array.isArray(x.markedForReview) ? x.markedForReview : [],
        startedAt: toIso(x.startedAt),
        submittedAt: toIso(x.submittedAt),
        status: x.status,
        score: x.score,
        correctCount: x.correctCount,
        wrongCount: x.wrongCount,
        unansweredCount: x.unansweredCount,
      } as ExamAttempt;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function startOrResumeExamAttempt(examId: string, userId: string): Promise<ExamAttempt> {
  const attemptId = `${examId}_${userId}`;
  const path = `exam_attempts/${attemptId}`;
  try {
    const ref = doc(db, 'exam_attempts', attemptId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const x = snap.data();
      return {
        id: snap.id,
        examId: x.examId,
        userId: x.userId,
        answers: (x.answers as Record<string, number>) || {},
        markedForReview: Array.isArray(x.markedForReview) ? x.markedForReview : [],
        startedAt: toIso(x.startedAt),
        submittedAt: toIso(x.submittedAt),
        status: x.status,
        score: x.score,
        correctCount: x.correctCount,
        wrongCount: x.wrongCount,
        unansweredCount: x.unansweredCount,
      };
    }

    await setDoc(ref, {
      examId,
      userId,
      answers: {},
      markedForReview: [],
      startedAt: serverTimestamp(),
      status: 'in_progress',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const created = await getDoc(ref);
    const x = created.data()!;
    return {
      id: created.id,
      examId: x.examId,
      userId: x.userId,
      answers: {},
      markedForReview: [],
      startedAt: toIso(x.startedAt) || new Date().toISOString(),
      status: 'in_progress',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function autoSaveExamAttempt(params: {
  examId: string;
  userId: string;
  answers: Record<string, number>;
  markedForReview: string[];
}) {
  const attemptId = `${params.examId}_${params.userId}`;
  const path = `exam_attempts/${attemptId}`;
  try {
    await updateDoc(doc(db, 'exam_attempts', attemptId), {
      answers: params.answers,
      markedForReview: params.markedForReview.slice(0, 200),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitExamAttempt(params: {
  exam: Exam;
  questions: McqQuestion[];
  userId: string;
  answers: Record<string, number>;
  markedForReview: string[];
}): Promise<ExamAttempt> {
  const attemptId = `${params.exam.id}_${params.userId}`;
  const path = `exam_attempts/${attemptId}`;
  const perQuestionMark =
    params.questions.length > 0 ? params.exam.totalMarks / params.questions.length : 1;

  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  for (const q of params.questions) {
    const selected = params.answers[q.id];
    if (selected === undefined || selected === null) {
      unansweredCount += 1;
    } else if (selected === q.correctIndex) {
      correctCount += 1;
    } else {
      wrongCount += 1;
    }
  }

  const rawScore =
    correctCount * perQuestionMark - wrongCount * (params.exam.negativeMarkingPerWrong || 0);
  const roundedScore = Math.round(rawScore * 100) / 100;

  try {
    const ref = doc(db, 'exam_attempts', attemptId);
    await updateDoc(ref, {
      answers: params.answers,
      markedForReview: params.markedForReview.slice(0, 200),
      submittedAt: serverTimestamp(),
      status: 'submitted',
      score: roundedScore,
      correctCount,
      wrongCount,
      unansweredCount,
      updatedAt: serverTimestamp(),
    });
    const updated = await getDoc(ref);
    const x = updated.data()!;
    await recordStudyActivityXpAndStreak({
      userId: params.userId,
      solvedCount: params.questions.length,
      correctCount,
      xpEarned: correctCount * 15 + 10,
    });
    return {
      id: updated.id,
      examId: x.examId,
      userId: x.userId,
      answers: x.answers,
      markedForReview: x.markedForReview,
      startedAt: toIso(x.startedAt),
      submittedAt: toIso(x.submittedAt),
      status: 'submitted',
      score: x.score,
      correctCount: x.correctCount,
      wrongCount: x.wrongCount,
      unansweredCount: x.unansweredCount,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// -----------------------------------------------------------------------------
// Leaderboard, Daily Streaks & Custom Mock Exams (Chorcha-Style Free Practice)
// -----------------------------------------------------------------------------

export function getCurrentIsoWeekKey(date = new Date()): string {
  const temp = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((temp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export async function recordStudyActivityXpAndStreak(params: {
  userId: string;
  solvedCount: number;
  correctCount: number;
  xpEarned: number;
  displayName?: string;
  collegeName?: string;
  classId?: AcademicClassId;
  academicYear?: AcademicYear;
  groupId?: HscGroupId;
}): Promise<{ streakDays: number; bestStreakDays: number; isFirstToday: boolean }> {
  const path = `leaderboard_profiles/${params.userId}`;
  try {
    const todayDate = new Date().toISOString().slice(0, 10);
    const yesterdayDate = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const weekKey = getCurrentIsoWeekKey();
    const ref = doc(db, 'leaderboard_profiles', params.userId);
    const snap = await getDoc(ref);

    let displayName = params.displayName || '';
    let collegeName = params.collegeName;
    let classId = params.classId;
    let academicYear = params.academicYear;
    let groupId = params.groupId;

    if (!displayName || !classId) {
      try {
        const userSnap = await getDoc(doc(db, 'users', params.userId));
        if (userSnap.exists()) {
          const u = userSnap.data();
          if (!displayName) displayName = String(u.fullName || 'RH Student');
          collegeName = u.collegeName || collegeName;
          classId = u.classId || classId;
          academicYear = u.academicYear || academicYear;
          groupId = u.groupId || groupId;
        }
      } catch {
        // Ignore if user doc not created yet
      }
    }

    const safeName = (displayName || 'HSC Student').trim().slice(0, 120);
    const safeDisplayName = safeName.length >= 2 ? safeName : 'HSC Student';
    const addSolved = Math.max(0, Math.round(params.solvedCount));
    const addCorrect = Math.max(0, Math.min(addSolved, Math.round(params.correctCount)));
    const addXp = Math.max(0, Math.round(params.xpEarned));

    if (snap.exists()) {
      const prev = snap.data();
      const prevDate = typeof prev.lastPracticeDate === 'string' ? prev.lastPracticeDate : '';
      const isFirstToday = prevDate !== todayDate;
      let nextStreak = Number(prev.streakDays || 0);
      if (prevDate === todayDate) {
        nextStreak = Math.max(1, nextStreak);
      } else if (prevDate === yesterdayDate) {
        nextStreak = nextStreak + 1;
      } else {
        nextStreak = 1;
      }

      const prevBest = Number(prev.bestStreakDays || prev.streakDays || 0);
      const nextBest = Math.min(3650, Math.max(prevBest, nextStreak));
      const prevDates = Array.isArray(prev.activeDates)
        ? (prev.activeDates as string[]).filter((d) => typeof d === 'string')
        : prevDate
        ? [prevDate]
        : [];
      const nextActiveDates = Array.from(new Set([...prevDates, todayDate]))
        .sort()
        .slice(-14);

      const nextWeeklyXp =
        prev.weekKey === weekKey ? Number(prev.weeklyXp || 0) + addXp : addXp;

      const updatePayload: Record<string, unknown> = {
        displayName: safeDisplayName,
        xp: Math.min(10000000, Number(prev.xp || 0) + addXp),
        weeklyXp: Math.min(1000000, nextWeeklyXp),
        monthlyXp: Math.min(5000000, Number(prev.monthlyXp || prev.weeklyXp || 0) + addXp),
        weekKey,
        streakDays: Math.min(3650, nextStreak),
        bestStreakDays: nextBest,
        activeDates: nextActiveDates,
        lastPracticeDate: todayDate,
        totalSolved: Math.min(100000, Number(prev.totalSolved || 0) + addSolved),
        totalCorrect: Math.min(100000, Number(prev.totalCorrect || 0) + addCorrect),
        updatedAt: serverTimestamp(),
      };
      if (collegeName) updatePayload.collegeName = String(collegeName).slice(0, 160);
      if (classId) updatePayload.classId = classId;
      if (academicYear) updatePayload.academicYear = academicYear;
      if (groupId) updatePayload.groupId = groupId;

      await updateDoc(ref, updatePayload);
      return { streakDays: Math.min(3650, nextStreak), bestStreakDays: nextBest, isFirstToday };
    } else {
      const initialStreak = addSolved > 0 ? 1 : 0;
      const createPayload: Record<string, unknown> = {
        uid: params.userId,
        displayName: safeDisplayName,
        xp: Math.min(10000000, addXp),
        weeklyXp: Math.min(1000000, addXp),
        monthlyXp: Math.min(5000000, addXp),
        weekKey,
        streakDays: initialStreak,
        bestStreakDays: initialStreak,
        activeDates: addSolved > 0 ? [todayDate] : [],
        lastPracticeDate: todayDate,
        totalSolved: Math.min(100000, addSolved),
        totalCorrect: Math.min(100000, addCorrect),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (collegeName) createPayload.collegeName = String(collegeName).slice(0, 160);
      if (classId) createPayload.classId = classId;
      if (academicYear) createPayload.academicYear = academicYear;
      if (groupId) createPayload.groupId = groupId;

      await setDoc(ref, createPayload);
      return { streakDays: initialStreak, bestStreakDays: initialStreak, isFirstToday: true };
    }
  } catch (err) {
    console.warn('Leaderboard sync skipped:', err);
    return { streakDays: 0, bestStreakDays: 0, isFirstToday: false };
  }
}

export async function fetchMyLeaderboardProfile(userId: string): Promise<LeaderboardProfile | null> {
  const path = `leaderboard_profiles/${userId}`;
  try {
    const snap = await getDoc(doc(db, 'leaderboard_profiles', userId));
    if (!snap.exists()) return null;
    const x = snap.data();
    return {
      uid: x.uid,
      displayName: x.displayName,
      collegeName: x.collegeName || '',
      classId: x.classId,
      academicYear: x.academicYear,
      groupId: x.groupId,
      xp: x.xp ?? 0,
      weeklyXp: x.weeklyXp ?? 0,
      monthlyXp: x.monthlyXp ?? x.weeklyXp ?? 0,
      weekKey: x.weekKey || getCurrentIsoWeekKey(),
      streakDays: x.streakDays ?? 0,
      bestStreakDays: x.bestStreakDays ?? x.streakDays ?? 0,
      activeDates: Array.isArray(x.activeDates) ? x.activeDates : [],
      lastPracticeDate: x.lastPracticeDate || '',
      totalSolved: x.totalSolved ?? 0,
      totalCorrect: x.totalCorrect ?? 0,
      createdAt: toIso(x.createdAt),
      updatedAt: toIso(x.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchLeaderboard(limitCount = 50): Promise<LeaderboardProfile[]> {
  const path = 'leaderboard_profiles';
  try {
    const snap = await getDocs(
      query(collection(db, path), orderBy('xp', 'desc'), limit(limitCount))
    );
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        uid: x.uid,
        displayName: x.displayName,
        collegeName: x.collegeName || '',
        classId: x.classId,
        academicYear: x.academicYear,
        groupId: x.groupId,
        xp: x.xp ?? 0,
        weeklyXp: x.weeklyXp ?? 0,
        monthlyXp: x.monthlyXp ?? x.weeklyXp ?? 0,
        weekKey: x.weekKey || getCurrentIsoWeekKey(),
        streakDays: x.streakDays ?? 0,
        bestStreakDays: x.bestStreakDays ?? x.streakDays ?? 0,
        activeDates: Array.isArray(x.activeDates) ? x.activeDates : [],
        lastPracticeDate: x.lastPracticeDate || '',
        totalSolved: x.totalSolved ?? 0,
        totalCorrect: x.totalCorrect ?? 0,
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCustomExamResult(params: {
  userId: string;
  title: string;
  subjectId: string;
  sourceMode: 'bank' | 'ai' | 'rapid' | 'wrong_review' | 'battle';
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  negativeMarkingPerWrong: number;
  score: number;
  durationSeconds: number;
  xpEarned: number;
}): Promise<string> {
  const path = 'custom_exams';
  try {
    const docRef = await addDoc(collection(db, path), {
      userId: params.userId,
      title: params.title.slice(0, 180),
      subjectId: params.subjectId.slice(0, 64),
      sourceMode: params.sourceMode,
      totalQuestions: Math.max(1, Math.round(params.totalQuestions)),
      correctCount: Math.max(0, Math.round(params.correctCount)),
      wrongCount: Math.max(0, Math.round(params.wrongCount)),
      unansweredCount: Math.max(0, Math.round(params.unansweredCount)),
      negativeMarkingPerWrong: params.negativeMarkingPerWrong,
      score: Math.round(params.score * 100) / 100,
      durationSeconds: Math.max(1, Math.round(params.durationSeconds)),
      xpEarned: Math.max(0, Math.round(params.xpEarned)),
      completedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    });

    await recordStudyActivityXpAndStreak({
      userId: params.userId,
      solvedCount: params.correctCount + params.wrongCount,
      correctCount: params.correctCount,
      xpEarned: params.xpEarned,
    });

    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchCustomExamResults(userId: string): Promise<CustomExamRecord[]> {
  const path = 'custom_exams';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('userId', '==', userId), limit(50))
    );
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          userId: x.userId,
          title: x.title,
          subjectId: x.subjectId,
          sourceMode: x.sourceMode,
          totalQuestions: x.totalQuestions ?? 0,
          correctCount: x.correctCount ?? 0,
          wrongCount: x.wrongCount ?? 0,
          unansweredCount: x.unansweredCount ?? 0,
          negativeMarkingPerWrong: x.negativeMarkingPerWrong ?? 0,
          score: x.score ?? 0,
          durationSeconds: x.durationSeconds ?? 0,
          xpEarned: x.xpEarned ?? 0,
          completedAt: toIso(x.completedAt),
        } as CustomExamRecord;
      })
      .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// -----------------------------------------------------------------------------
// Notifications
// -----------------------------------------------------------------------------

export async function fetchUserNotifications(userId: string): Promise<UserNotification[]> {
  const path = 'notifications';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('userId', '==', userId), limit(50))
    );
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          userId: x.userId,
          type: x.type,
          title: x.title,
          message: x.message,
          isRead: Boolean(x.isRead),
          linkTo: x.linkTo || '',
          createdAt: toIso(x.createdAt),
        } as UserNotification;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createUserNotificationIdempotent(params: {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  linkTo?: string;
}): Promise<boolean> {
  const safeId = params.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const ref = doc(db, 'notifications', safeId);
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) return false;
    await setDoc(ref, {
      userId: params.userId,
      type: params.type,
      title: params.title.slice(0, 180),
      message: params.message.slice(0, 600),
      isRead: false,
      linkTo: (params.linkTo || '').slice(0, 200),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    console.warn('Notification creation skipped:', err);
    return false;
  }
}

export async function markNotificationRead(notificationId: string) {
  const path = `notifications/${notificationId}`;
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      isRead: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsRead(userId: string, unreadIds: string[]) {
  if (!userId || unreadIds.length === 0) return;
  const batch = writeBatch(db);
  for (const id of unreadIds.slice(0, 50)) {
    batch.update(doc(db, 'notifications', id), {
      isRead: true,
      updatedAt: serverTimestamp(),
    });
  }
  await batch.commit();
}

// -----------------------------------------------------------------------------
// Admin Panel Queries & Mutations
// -----------------------------------------------------------------------------

export async function fetchAdminDashboardMetrics() {
  try {
    const [studentsCount, questionsCount, cqCount, examsCount] = await Promise.all([
      getCountFromServer(collection(db, 'users')),
      getCountFromServer(collection(db, 'questions')),
      getCountFromServer(collection(db, 'cq_questions')),
      getCountFromServer(collection(db, 'exams')),
    ]);
    return {
      totalStudents: studentsCount.data().count,
      totalMcq: questionsCount.data().count,
      totalCq: cqCount.data().count,
      totalExams: examsCount.data().count,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_metrics');
  }
}

export async function fetchAllStudents(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        uid: x.uid,
        fullName: x.fullName,
        email: x.email,
        phoneNumber: x.phoneNumber || '',
        photoURL: x.photoURL || '',
        collegeName: x.collegeName || '',
        educationBoard: x.educationBoard,
        classId: x.classId,
        academicYear: x.academicYear,
        sessionYear: x.sessionYear || '',
        groupId: x.groupId,
        selectedSubjectIds: Array.isArray(x.selectedSubjectIds) ? x.selectedSubjectIds : [],
        dailyTargetMinutes: x.dailyTargetMinutes ?? 30,
        lowDataMode: Boolean(x.lowDataMode),
        accountRole: x.accountRole || 'student',
        referralCode: x.referralCode || '',
        referredBy: x.referredBy || '',
        parentLinkCode: x.parentLinkCode || '',
        linkedStudentUid: x.linkedStudentUid || '',
        status: x.status || 'active',
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      } as UserProfile;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleStudentAccountStatus(
  studentUid: string,
  nextStatus: 'active' | 'disabled',
  actor: { uid: string; email: string }
) {
  const path = `users/${studentUid}`;
  try {
    await updateDoc(doc(db, 'users', studentUid), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: nextStatus === 'disabled' ? 'DISABLE_STUDENT' : 'ACTIVATE_STUDENT',
      targetCollection: 'users',
      targetId: studentUid,
      summary: `Changed student account status to ${nextStatus}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateStudentAccountRole(
  studentUid: string,
  nextRole: 'student' | 'teacher' | 'parent',
  actor: { uid: string; email: string }
) {
  const path = `users/${studentUid}`;
  try {
    await updateDoc(doc(db, 'users', studentUid), {
      accountRole: nextRole,
      updatedAt: serverTimestamp(),
    });
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'UPDATE_STUDENT_ROLE',
      targetCollection: 'users',
      targetId: studentUid,
      summary: `Changed account role to ${nextRole}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function upsertClass(
  data: Omit<AcademicClass, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('class', data.nameEn);
  const path = `classes/${id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'classes', id), {
        id,
        levelId: data.levelId,
        nameBn: data.nameBn.slice(0, 120),
        nameEn: data.nameEn.slice(0, 120),
        order: data.order,
        isActive: data.isActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'classes', id), {
        levelId: data.levelId,
        nameBn: data.nameBn.slice(0, 120),
        nameEn: data.nameEn.slice(0, 120),
        order: data.order,
        isActive: data.isActive,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_CLASS' : 'UPDATE_CLASS',
      targetCollection: 'classes',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} class ${data.nameEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertGroup(
  data: AcademicGroup & { isActive: boolean },
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const path = `groups/${data.id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'groups', data.id), {
        id: data.id,
        classIds: data.classIds.slice(0, 20),
        nameBn: data.nameBn.slice(0, 120),
        nameEn: data.nameEn.slice(0, 120),
        descriptionBn: data.descriptionBn.slice(0, 500),
        descriptionEn: data.descriptionEn.slice(0, 500),
        isActive: data.isActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'groups', data.id), {
        classIds: data.classIds.slice(0, 20),
        nameBn: data.nameBn.slice(0, 120),
        nameEn: data.nameEn.slice(0, 120),
        descriptionBn: data.descriptionBn.slice(0, 500),
        descriptionEn: data.descriptionEn.slice(0, 500),
        isActive: data.isActive,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_GROUP' : 'UPDATE_GROUP',
      targetCollection: 'groups',
      targetId: data.id,
      summary: `${isNew ? 'Created' : 'Updated'} group ${data.nameEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertSubject(
  data: Omit<Subject, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('subj', data.nameEn);
  const path = `subjects/${id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'subjects', id), {
        id,
        classId: data.classId,
        groupIds: data.groupIds,
        code: data.code.slice(0, 24),
        nameBn: data.nameBn.slice(0, 140),
        nameEn: data.nameEn.slice(0, 140),
        isCompulsory: data.isCompulsory,
        isOptional: data.isOptional,
        paper: data.paper || 'Single',
        chapterCount: data.chapterCount || 0,
        isPublished: data.isPublished,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'subjects', id), {
        classId: data.classId,
        groupIds: data.groupIds,
        code: data.code.slice(0, 24),
        nameBn: data.nameBn.slice(0, 140),
        nameEn: data.nameEn.slice(0, 140),
        isCompulsory: data.isCompulsory,
        isOptional: data.isOptional,
        paper: data.paper || 'Single',
        chapterCount: data.chapterCount || 0,
        isPublished: data.isPublished,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_SUBJECT' : 'UPDATE_SUBJECT',
      targetCollection: 'subjects',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} subject ${data.nameEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSubjectDoc(subjectId: string, actor: { uid: string; email: string }) {
  const path = `subjects/${subjectId}`;
  try {
    await deleteDoc(doc(db, 'subjects', subjectId));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE_SUBJECT',
      targetCollection: 'subjects',
      targetId: subjectId,
      summary: `Deleted subject ${subjectId}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertBook(
  data: Omit<Book, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('book', data.titleEn);
  const path = `books/${id}`;
  const payload = {
    id,
    classId: data.classId,
    subjectId: data.subjectId,
    groupIds: data.groupIds,
    paper: data.paper || 'Single',
    code: (data.code || '').slice(0, 24),
    titleBn: data.titleBn.slice(0, 180),
    titleEn: data.titleEn.slice(0, 180),
    publisher: (data.publisher || 'NCTB').slice(0, 80),
    order: data.order ?? 1,
    isPublished: data.isPublished,
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'books', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'books', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_BOOK' : 'UPDATE_BOOK',
      targetCollection: 'books',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} book ${data.titleEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBookDoc(bookId: string, actor: { uid: string; email: string }) {
  const path = `books/${bookId}`;
  try {
    await deleteDoc(doc(db, 'books', bookId));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE_BOOK',
      targetCollection: 'books',
      targetId: bookId,
      summary: `Deleted book ${bookId}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertChapter(
  data: Omit<Chapter, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('ch', data.titleEn);
  const path = `chapters/${id}`;
  const payload = {
    id,
    subjectId: data.subjectId,
    ...(data.bookId ? { bookId: data.bookId.slice(0, 64) } : {}),
    order: data.order,
    titleBn: data.titleBn.slice(0, 180),
    titleEn: data.titleEn.slice(0, 180),
    summaryBn: (data.summaryBn || '').slice(0, 1000),
    summaryEn: (data.summaryEn || '').slice(0, 1000),
    isPublished: data.isPublished,
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'chapters', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'chapters', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_CHAPTER' : 'UPDATE_CHAPTER',
      targetCollection: 'chapters',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} chapter ${data.titleEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteChapterDoc(chapterId: string, actor: { uid: string; email: string }) {
  const path = `chapters/${chapterId}`;
  try {
    await deleteDoc(doc(db, 'chapters', chapterId));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE_CHAPTER',
      targetCollection: 'chapters',
      targetId: chapterId,
      summary: `Deleted chapter ${chapterId}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertTopic(
  data: Omit<Topic, 'createdAt' | 'updatedAt'> & { isPublished: boolean },
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('topic', data.titleEn);
  const path = `topics/${id}`;
  const payload = {
    id,
    subjectId: data.subjectId,
    chapterId: data.chapterId,
    ...(data.bookId ? { bookId: data.bookId.slice(0, 64) } : {}),
    ...(data.unitLabel ? { unitLabel: data.unitLabel.slice(0, 48) } : {}),
    order: data.order,
    titleBn: data.titleBn.slice(0, 180),
    titleEn: data.titleEn.slice(0, 180),
    isPublished: data.isPublished,
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'topics', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'topics', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_TOPIC' : 'UPDATE_TOPIC',
      targetCollection: 'topics',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} topic ${data.titleEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTopicDoc(topicId: string, actor: { uid: string; email: string }) {
  const path = `topics/${topicId}`;
  try {
    await deleteDoc(doc(db, 'topics', topicId));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE_TOPIC',
      targetCollection: 'topics',
      targetId: topicId,
      summary: `Deleted topic/unit ${topicId}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertMcqQuestion(
  data: Omit<McqQuestion, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('mcq');
  const path = `questions/${id}`;
  const payload = stripUndefinedFields({
    questionText: data.questionText.slice(0, 1500),
    options: data.options.map((o) => o.slice(0, 400)),
    correctIndex: data.correctIndex,
    explanation: data.explanation.slice(0, 2000),
    wrongOptionReasons: data.wrongOptionReasons?.map((r) => r.slice(0, 400)),
    formulaHint: data.formulaHint ? data.formulaHint.slice(0, 400) : undefined,
    questionTypeTag: data.questionTypeTag,
    sourceCategory: data.sourceCategory,
    subjectId: data.subjectId,
    chapterId: data.chapterId,
    bookId: data.bookId ? data.bookId.slice(0, 64) : undefined,
    topicId: (data.topicId || '').slice(0, 64),
    classId: data.classId ? data.classId.slice(0, 32) : undefined,
    difficulty: data.difficulty,
    source: data.source.slice(0, 180),
    verificationStatus: data.verificationStatus,
    isPublished: data.isPublished,
  });
  try {
    if (isNew) {
      await setDoc(doc(db, 'questions', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'questions', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_MCQ' : 'UPDATE_MCQ',
      targetCollection: 'questions',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} MCQ question in subject ${data.subjectId}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMcqQuestion(id: string, actor: { uid: string; email: string }) {
  const path = `questions/${id}`;
  try {
    await deleteDoc(doc(db, 'questions', id));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE_MCQ',
      targetCollection: 'questions',
      targetId: id,
      summary: `Deleted MCQ ${id}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertCqQuestion(
  data: Omit<CqQuestion, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('cq');
  const path = `cq_questions/${id}`;
  const payload = stripUndefinedFields({
    stem: data.stem.slice(0, 3000),
    partKa: data.partKa.slice(0, 600),
    partKha: data.partKha.slice(0, 600),
    partGa: data.partGa.slice(0, 800),
    partGha: data.partGha.slice(0, 800),
    modelAnswerKa: data.modelAnswerKa.slice(0, 1500),
    modelAnswerKha: data.modelAnswerKha.slice(0, 2000),
    modelAnswerGa: data.modelAnswerGa.slice(0, 3000),
    modelAnswerGha: data.modelAnswerGha.slice(0, 3500),
    markingGuideline: data.markingGuideline.slice(0, 2000),
    marksBreakdown: data.marksBreakdown,
    writingGuidelines: data.writingGuidelines ? data.writingGuidelines.slice(0, 2000) : undefined,
    rubricCriteria: data.rubricCriteria?.slice(0, 8).map((r) => r.slice(0, 400)),
    subjectId: data.subjectId,
    chapterId: data.chapterId,
    bookId: data.bookId ? data.bookId.slice(0, 64) : undefined,
    classId: data.classId ? data.classId.slice(0, 32) : undefined,
    source: data.source.slice(0, 180),
    sourceCategory: data.sourceCategory,
    verificationStatus: data.verificationStatus,
    isPublished: data.isPublished,
  });
  try {
    if (isNew) {
      await setDoc(doc(db, 'cq_questions', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'cq_questions', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_CQ' : 'UPDATE_CQ',
      targetCollection: 'cq_questions',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} CQ in subject ${data.subjectId}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCqQuestion(id: string, actor: { uid: string; email: string }) {
  const path = `cq_questions/${id}`;
  try {
    await deleteDoc(doc(db, 'cq_questions', id));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE_CQ',
      targetCollection: 'cq_questions',
      targetId: id,
      summary: `Deleted CQ ${id}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertExam(
  data: Omit<Exam, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('exam', data.title);
  const path = `exams/${id}`;
  const payload = stripUndefinedFields({
    title: data.title.slice(0, 180),
    instructions: data.instructions.slice(0, 2000),
    subjectId: data.subjectId,
    classId: data.classId ? data.classId.slice(0, 32) : undefined,
    groupId: data.groupId,
    examCategory: data.examCategory || 'subject',
    questionIds: data.questionIds.slice(0, 200),
    durationMinutes: data.durationMinutes,
    totalMarks: data.totalMarks,
    negativeMarkingPerWrong: data.negativeMarkingPerWrong,
    availableFrom: data.availableFrom,
    availableUntil: data.availableUntil,
    resultReleaseAt: data.resultReleaseAt,
    isPublished: data.isPublished,
  });
  try {
    if (isNew) {
      await setDoc(doc(db, 'exams', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'exams', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_EXAM' : 'UPDATE_EXAM',
      targetCollection: 'exams',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} exam ${data.title}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteExamDoc(id: string, actor: { uid: string; email: string }) {
  const path = `exams/${id}`;
  try {
    await deleteDoc(doc(db, 'exams', id));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE_EXAM',
      targetCollection: 'exams',
      targetId: id,
      summary: `Deleted exam ${id}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertBoardQuestion(
  data: Omit<BoardQuestion, 'createdAt'> & { isPublished: boolean },
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('bq');
  const path = `board_questions/${id}`;
  const payload = stripUndefinedFields({
    board: data.board,
    year: data.year,
    classId: data.classId ? data.classId.slice(0, 32) : undefined,
    groupId: data.groupId,
    subjectId: data.subjectId,
    chapterId: (data.chapterId || '').slice(0, 64),
    topicId: data.topicId ? data.topicId.slice(0, 64) : undefined,
    unitLabel: data.unitLabel ? data.unitLabel.slice(0, 80) : undefined,
    questionType: data.questionType,
    content: data.content.slice(0, 4000),
    source: data.source.slice(0, 180),
    sourceCategory: data.sourceCategory,
    verificationStatus: data.verificationStatus,
    isPublished: data.isPublished,
  });
  try {
    if (isNew) {
      await setDoc(doc(db, 'board_questions', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'board_questions', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_BOARD_Q' : 'UPDATE_BOARD_Q',
      targetCollection: 'board_questions',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} ${data.board} ${data.year} question`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBoardQuestion(id: string, actor: { uid: string; email: string }) {
  const path = `board_questions/${id}`;
  try {
    await deleteDoc(doc(db, 'board_questions', id));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE_BOARD_Q',
      targetCollection: 'board_questions',
      targetId: id,
      summary: `Deleted board question ${id}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertNotice(
  data: Omit<Notice, 'createdBy'>,
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('notice', data.title);
  const path = `notices/${id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'notices', id), {
        title: data.title.slice(0, 200),
        body: data.body.slice(0, 4000),
        category: data.category,
        isPublished: data.isPublished,
        publishedAt: data.publishedAt || new Date().toISOString(),
        createdBy: actor.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'notices', id), {
        title: data.title.slice(0, 200),
        body: data.body.slice(0, 4000),
        category: data.category,
        isPublished: data.isPublished,
        publishedAt: data.publishedAt || new Date().toISOString(),
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_NOTICE' : 'UPDATE_NOTICE',
      targetCollection: 'notices',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} notice: ${data.title}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteNoticeDoc(id: string, actor: { uid: string; email: string }) {
  const path = `notices/${id}`;
  try {
    await deleteDoc(doc(db, 'notices', id));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE_NOTICE',
      targetCollection: 'notices',
      targetId: id,
      summary: `Deleted notice ${id}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllExamAttemptsAdmin(): Promise<ExamAttempt[]> {
  const path = 'exam_attempts';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        examId: x.examId,
        userId: x.userId,
        answers: x.answers || {},
        markedForReview: Array.isArray(x.markedForReview) ? x.markedForReview : [],
        startedAt: toIso(x.startedAt),
        submittedAt: toIso(x.submittedAt),
        status: x.status,
        score: x.score,
        correctCount: x.correctCount,
        wrongCount: x.wrongCount,
        unansweredCount: x.unansweredCount,
      } as ExamAttempt;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminRoles(): Promise<AdminRoleRecord[]> {
  const path = 'admin_roles';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        uid: x.uid,
        email: x.email,
        role: x.role,
        assignedBy: x.assignedBy,
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      } as AdminRoleRecord;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function assignAdminRole(
  targetUid: string,
  email: string,
  role: AdminRoleType,
  actor: { uid: string; email: string }
) {
  const path = `admin_roles/${targetUid}`;
  try {
    const ref = doc(db, 'admin_roles', targetUid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        role,
        assignedBy: actor.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: targetUid,
        email: email.slice(0, 180),
        role,
        assignedBy: actor.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'ASSIGN_ADMIN_ROLE',
      targetCollection: 'admin_roles',
      targetId: targetUid,
      summary: `Assigned role ${role} to ${email}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function revokeAdminRole(targetUid: string, actor: { uid: string; email: string }) {
  const path = `admin_roles/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admin_roles', targetUid));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'REVOKE_ADMIN_ROLE',
      targetCollection: 'admin_roles',
      targetId: targetUid,
      summary: `Revoked admin role for ${targetUid}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAuditLogs(): Promise<AuditLog[]> {
  const path = 'audit_logs';
  try {
    const snap = await getDocs(
      query(collection(db, path), orderBy('createdAt', 'desc'), limit(150))
    );
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        actorUid: x.actorUid,
        actorEmail: x.actorEmail,
        action: x.action,
        targetCollection: x.targetCollection,
        targetId: x.targetId,
        summary: x.summary,
        createdAt: toIso(x.createdAt),
      } as AuditLog;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// -----------------------------------------------------------------------------
// Admin-Triggered NCTB HSC Comprehensive Curriculum Seeder (Batched & Idempotent)
// -----------------------------------------------------------------------------

interface BatchWriteOp {
  collectionName: string;
  id: string;
  data: Record<string, unknown>;
}

async function fetchExistingDocIds(collectionName: string): Promise<Set<string>> {
  try {
    const snap = await getDocs(collection(db, collectionName));
    return new Set(snap.docs.map((d) => d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

function stripUndefinedFields(obj: Record<string, unknown>): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) clean[k] = v;
  }
  return clean;
}

async function commitBatchedInserts(ops: BatchWriteOp[]) {
  const CHUNK_SIZE = 250;
  for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
    const chunk = ops.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const op of chunk) {
      batch.set(doc(db, op.collectionName, op.id), {
        ...stripUndefinedFields(op.data),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  }
}

export async function seedStarterHscCurriculum(actor: { uid: string; email: string }) {
  const [
    existingClasses,
    existingGroups,
    existingSubjects,
    existingBooks,
    existingChapters,
    existingTopics,
    existingQuestions,
    existingCqs,
    existingExams,
    existingBoardQs,
    existingNotices,
    existingLessons,
    existingResources,
    existingEnglishTasks,
    existingEnglishBlueprints,
  ] = await Promise.all([
    fetchExistingDocIds('classes'),
    fetchExistingDocIds('groups'),
    fetchExistingDocIds('subjects'),
    fetchExistingDocIds('books'),
    fetchExistingDocIds('chapters'),
    fetchExistingDocIds('topics'),
    fetchExistingDocIds('questions'),
    fetchExistingDocIds('cq_questions'),
    fetchExistingDocIds('exams'),
    fetchExistingDocIds('board_questions'),
    fetchExistingDocIds('notices'),
    fetchExistingDocIds('lessons'),
    fetchExistingDocIds('resources'),
    fetchExistingDocIds('english_tasks'),
    fetchExistingDocIds('english_blueprints'),
  ]);

  const parentOps: BatchWriteOp[] = [];
  for (const c of ALL_CLASS_OPTIONS) {
    if (!existingClasses.has(c.id)) {
      parentOps.push({
        collectionName: 'classes',
        id: c.id,
        data: {
          id: c.id,
          levelId: c.levelId,
          nameBn: c.nameBn,
          nameEn: c.nameEn,
          order: c.order,
          isActive: true,
        },
      });
    }
  }

  const groupsData = [
    {
      id: 'general' as const,
      classIds: ['class-6', 'class-7', 'class-8'],
      nameBn: 'সাধারণ বিভাগ (৬ষ্ঠ–৮ম শ্রেণি)',
      nameEn: 'General (Classes 6–8)',
      descriptionBn: '৬ষ্ঠ, ৭ম ও ৮ম শ্রেণির সকল আবশ্যিক NCTB বিষয়',
      descriptionEn: 'All core NCTB subjects for Classes 6, 7, and 8',
      isActive: true,
    },
    {
      id: 'science' as const,
      classIds: ['class-9', 'class-10', 'hsc-1st', 'hsc-2nd'],
      nameBn: 'বিজ্ঞান বিভাগ',
      nameEn: 'Science',
      descriptionBn: 'পদার্থবিজ্ঞান, রসায়ন, উচ্চতর গণিত ও জীববিজ্ঞান শাখা',
      descriptionEn: 'Physics, Chemistry, Higher Mathematics, and Biology track',
      isActive: true,
    },
    {
      id: 'humanities' as const,
      classIds: ['class-9', 'class-10', 'hsc-1st', 'hsc-2nd'],
      nameBn: 'মানবিক বিভাগ',
      nameEn: 'Humanities',
      descriptionBn: 'ইতিহাস, পৌরনীতি, অর্থনীতি ও সমাজবিজ্ঞান শাখা',
      descriptionEn: 'History, Civics, Economics, and Sociology track',
      isActive: true,
    },
    {
      id: 'business-studies' as const,
      classIds: ['class-9', 'class-10', 'hsc-1st', 'hsc-2nd'],
      nameBn: 'ব্যবসায় শিক্ষা বিভাগ',
      nameEn: 'Business Studies',
      descriptionBn: 'হিসাববিজ্ঞান, ব্যবসায় সংগঠন ও ফিন্যান্স শাখা',
      descriptionEn: 'Accounting, Business Organization, and Finance track',
      isActive: true,
    },
  ];
  for (const g of groupsData) {
    if (!existingGroups.has(g.id)) {
      parentOps.push({ collectionName: 'groups', id: g.id, data: g });
    }
  }
  if (parentOps.length > 0) await commitBatchedInserts(parentOps);

  const combinedSubjects = [...HSC_SUBJECTS_PACK, ...SCHOOL_SUBJECTS_PACK];
  const combinedChapters = [
    ...HSC_CHAPTERS_PACK,
    ...HSC2_CHAPTERS_PACK,
    ...SCHOOL_CHAPTERS_PACK,
    ...EXTRA_CURRICULUM_CHAPTERS,
    ...CLASS10_CHAPTERS_PACK,
  ];
  const combinedTopics = [
    ...HSC_TOPICS_PACK,
    ...HSC2_TOPICS_PACK,
    ...SCHOOL_TOPICS_PACK,
    ...CLASS10_TOPICS_PACK,
  ];
  const combinedMcqs = [
    ...HSC_MCQS_PACK,
    ...HSC2_MCQS_PACK,
    ...SCHOOL_MCQS_PACK,
    ...TEN_YEAR_BOARD_MCQS,
  ];
  const combinedCqs = [...HSC_CQS_PACK, ...HSC2_CQS_PACK, ...SCHOOL_CQS_PACK];
  const combinedExams = [
    ...HSC_EXAMS_PACK,
    ...HSC2_EXAMS_PACK,
    ...SCHOOL_EXAMS_PACK,
    ...TEN_YEAR_MODEL_EXAMS,
    ...CLASS10_EXAMS_PACK,
  ];
  const combinedBoardQs = [
    ...HSC_BOARD_QUESTIONS_PACK,
    ...HSC2_BOARD_QUESTIONS_PACK,
    ...SCHOOL_BOARD_QUESTIONS_PACK,
    ...TEN_YEAR_BOARD_QUESTIONS,
  ];
  const combinedLessons = [...HSC_LESSONS_PACK, ...HSC2_LESSONS_PACK, ...SCHOOL_LESSONS_PACK];
  const combinedResources = [
    ...HSC_RESOURCES_PACK,
    ...HSC2_RESOURCES_PACK,
    ...SCHOOL_RESOURCES_PACK,
  ];

  const subjectOps: BatchWriteOp[] = [];
  const queuedSubjectIds = new Set<string>();
  for (const s of combinedSubjects) {
    if (!existingSubjects.has(s.id) && !queuedSubjectIds.has(s.id)) {
      queuedSubjectIds.add(s.id);
      subjectOps.push({ collectionName: 'subjects', id: s.id, data: { ...s } });
    }
  }
  if (subjectOps.length > 0) await commitBatchedInserts(subjectOps);

  const chapterOps: BatchWriteOp[] = [];
  const queuedBookIds = new Set<string>();
  for (const b of [...CLASS10_BOOKS_PACK, ...HSC2_BOOKS_PACK]) {
    if (!existingBooks.has(b.id) && !queuedBookIds.has(b.id)) {
      queuedBookIds.add(b.id);
      chapterOps.push({ collectionName: 'books', id: b.id, data: { ...b } });
    }
  }
  const queuedChapterIds = new Set<string>();
  for (const ch of combinedChapters) {
    if (!existingChapters.has(ch.id) && !queuedChapterIds.has(ch.id)) {
      queuedChapterIds.add(ch.id);
      chapterOps.push({ collectionName: 'chapters', id: ch.id, data: { ...ch } });
    }
  }
  if (chapterOps.length > 0) await commitBatchedInserts(chapterOps);

  const contentOps: BatchWriteOp[] = [];
  const queuedTopicIds = new Set<string>();
  for (const tp of combinedTopics) {
    if (!existingTopics.has(tp.id) && !queuedTopicIds.has(tp.id)) {
      queuedTopicIds.add(tp.id);
      contentOps.push({ collectionName: 'topics', id: tp.id, data: { ...tp } });
    }
  }
  const queuedMcqIds = new Set<string>();
  for (const { id, ...mcqData } of combinedMcqs) {
    if (!existingQuestions.has(id) && !queuedMcqIds.has(id)) {
      queuedMcqIds.add(id);
      contentOps.push({ collectionName: 'questions', id, data: mcqData });
    }
  }
  const queuedCqIds = new Set<string>();
  for (const { id, ...cqData } of combinedCqs) {
    if (!existingCqs.has(id) && !queuedCqIds.has(id)) {
      queuedCqIds.add(id);
      contentOps.push({ collectionName: 'cq_questions', id, data: cqData });
    }
  }
  const queuedExamIds = new Set<string>();
  for (const { id, ...examData } of combinedExams) {
    if (!existingExams.has(id) && !queuedExamIds.has(id)) {
      queuedExamIds.add(id);
      contentOps.push({ collectionName: 'exams', id, data: examData });
    }
  }
  const queuedBqIds = new Set<string>();
  for (const { id, ...bqData } of combinedBoardQs) {
    if (!existingBoardQs.has(id) && !queuedBqIds.has(id)) {
      queuedBqIds.add(id);
      contentOps.push({ collectionName: 'board_questions', id, data: bqData });
    }
  }
  for (const lesson of combinedLessons) {
    if (!existingLessons.has(lesson.id)) {
      contentOps.push({ collectionName: 'lessons', id: lesson.id, data: { ...lesson } });
    }
  }
  for (const res of combinedResources) {
    if (!existingResources.has(res.id)) {
      contentOps.push({ collectionName: 'resources', id: res.id, data: { ...res } });
    }
  }
  for (const engTask of [...CLASS10_ENGLISH_TASKS_PACK, ...HSC2_ENGLISH_TASKS_PACK]) {
    if (!existingEnglishTasks.has(engTask.id)) {
      const { createdAt: _c, updatedAt: _u, ...restTask } = engTask;
      contentOps.push({ collectionName: 'english_tasks', id: engTask.id, data: restTask });
    }
  }

  if (!existingNotices.has('notice-welcome-hsc')) {
    contentOps.push({
      collectionName: 'notices',
      id: 'notice-welcome-hsc',
      data: {
        title: 'RH Learn ক্লাস ৬–১২ পূর্ণাঙ্গ ফ্রি প্রস্তুতি চালু হয়েছে',
        body: 'Class 6 থেকে HSC পর্যন্ত বিজ্ঞান, মানবিক, ব্যবসায় শিক্ষা ও সাধারণ বিভাগের শিক্ষার্থীরা সম্পূর্ণ বিনামূল্যে MCQ, CQ, ১০ বছরের বোর্ড আর্কাইভ, র‍্যাপিড প্র্যাকটিস, লাইভ ব্যাটল ও AI টিউটর ব্যবহার করতে পারবেন।',
        category: 'announcement',
        isPublished: true,
        publishedAt: new Date().toISOString(),
        createdBy: actor.uid,
      },
    });
  }
  if (!existingNotices.has('notice-battle-royale-launch')) {
    contentOps.push({
      collectionName: 'notices',
      id: 'notice-battle-royale-launch',
      data: {
        title: 'লাইভ ব্যাটল রয়্যাল ও ফ্ল্যাশকার্ড ভল্ট এখন উন্মুক্ত',
        body: 'বন্ধুদের সাথে ১ বনাম ১ ডুয়েল অথবা ১০ জনের ব্যাটল রয়্যাল রুমে রিয়েল-টাইম MCQ প্রতিযোগিতায় অংশ নিন এবং দৈনিক স্ট্রিক ধরে রাখুন।',
        category: 'exam',
        isPublished: true,
        publishedAt: new Date().toISOString(),
        createdBy: actor.uid,
      },
    });
  }

  if (contentOps.length > 0) {
    await commitBatchedInserts(contentOps);
  }

  if (!existingEnglishBlueprints.has(DEFAULT_SSC_ENGLISH_BLUEPRINT.id)) {
    await setDoc(
      doc(db, 'english_blueprints', DEFAULT_SSC_ENGLISH_BLUEPRINT.id),
      {
        id: DEFAULT_SSC_ENGLISH_BLUEPRINT.id,
        classId: DEFAULT_SSC_ENGLISH_BLUEPRINT.classId,
        titleBn: DEFAULT_SSC_ENGLISH_BLUEPRINT.titleBn.slice(0, 180),
        titleEn: DEFAULT_SSC_ENGLISH_BLUEPRINT.titleEn.slice(0, 180),
        paper1TotalMarks: DEFAULT_SSC_ENGLISH_BLUEPRINT.paper1TotalMarks,
        paper2TotalMarks: DEFAULT_SSC_ENGLISH_BLUEPRINT.paper2TotalMarks,
        sections: DEFAULT_SSC_ENGLISH_BLUEPRINT.sections,
        updatedBy: actor.uid,
        updatedAt: serverTimestamp(),
      }
    );
  }
  if (!existingEnglishBlueprints.has(DEFAULT_HSC2_ENGLISH_BLUEPRINT.id)) {
    await setDoc(
      doc(db, 'english_blueprints', DEFAULT_HSC2_ENGLISH_BLUEPRINT.id),
      {
        id: DEFAULT_HSC2_ENGLISH_BLUEPRINT.id,
        classId: DEFAULT_HSC2_ENGLISH_BLUEPRINT.classId,
        titleBn: DEFAULT_HSC2_ENGLISH_BLUEPRINT.titleBn.slice(0, 180),
        titleEn: DEFAULT_HSC2_ENGLISH_BLUEPRINT.titleEn.slice(0, 180),
        paper1TotalMarks: DEFAULT_HSC2_ENGLISH_BLUEPRINT.paper1TotalMarks,
        paper2TotalMarks: DEFAULT_HSC2_ENGLISH_BLUEPRINT.paper2TotalMarks,
        sections: DEFAULT_HSC2_ENGLISH_BLUEPRINT.sections,
        updatedBy: actor.uid,
        updatedAt: serverTimestamp(),
      }
    );
  }

  await logAdminAudit({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: 'SEED_STARTER_CURRICULUM',
    targetCollection: 'subjects',
    targetId: 'nctb-class6-12-pack-v6',
    summary: `Synced full NCTB Class 6-12, Class 10 books/English blueprint & board archive (${subjectOps.length} subjects, ${chapterOps.length} books/chapters, ${contentOps.length} items added)`,
  });
}

let autoSeedStarted = false;
export async function ensureStarterCurriculumSeededIfEmpty(actor: { uid: string; email: string }) {
  if (autoSeedStarted) return;
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) return;
  autoSeedStarted = true;
  try {
    const tokenResult = await currentUser.getIdTokenResult();
    if (tokenResult.claims.email_verified !== true) {
      autoSeedStarted = false;
      return;
    }

    const [subjCount, bookCount, chapCount, mcqCount, bqCount, cqCount, examCount, lessonCount, resCount, engCount] = await Promise.all([
      getCountFromServer(collection(db, 'subjects')),
      getCountFromServer(collection(db, 'books')),
      getCountFromServer(collection(db, 'chapters')),
      getCountFromServer(collection(db, 'questions')),
      getCountFromServer(collection(db, 'board_questions')),
      getCountFromServer(collection(db, 'cq_questions')),
      getCountFromServer(collection(db, 'exams')),
      getCountFromServer(collection(db, 'lessons')),
      getCountFromServer(collection(db, 'resources')),
      getCountFromServer(collection(db, 'english_tasks')),
    ]);

    const uniqueChapterIds = new Set([
      ...HSC_CHAPTERS_PACK.map((c) => c.id),
      ...HSC2_CHAPTERS_PACK.map((c) => c.id),
      ...SCHOOL_CHAPTERS_PACK.map((c) => c.id),
      ...EXTRA_CURRICULUM_CHAPTERS.map((c) => c.id),
      ...CLASS10_CHAPTERS_PACK.map((c) => c.id),
    ]);
    const uniqueExamIds = new Set([
      ...HSC_EXAMS_PACK.map((e) => e.id),
      ...HSC2_EXAMS_PACK.map((e) => e.id),
      ...SCHOOL_EXAMS_PACK.map((e) => e.id),
      ...TEN_YEAR_MODEL_EXAMS.map((e) => e.id),
      ...CLASS10_EXAMS_PACK.map((e) => e.id),
    ]);
    const expectedSubjects = HSC_SUBJECTS_PACK.length + SCHOOL_SUBJECTS_PACK.length;
    const expectedBooks = CLASS10_BOOKS_PACK.length + HSC2_BOOKS_PACK.length;
    const expectedChapters = uniqueChapterIds.size;
    const expectedMcqs =
      HSC_MCQS_PACK.length +
      HSC2_MCQS_PACK.length +
      SCHOOL_MCQS_PACK.length +
      TEN_YEAR_BOARD_MCQS.length;
    const expectedBoardQs =
      HSC_BOARD_QUESTIONS_PACK.length +
      HSC2_BOARD_QUESTIONS_PACK.length +
      SCHOOL_BOARD_QUESTIONS_PACK.length +
      TEN_YEAR_BOARD_QUESTIONS.length;
    const expectedCqs = HSC_CQS_PACK.length + HSC2_CQS_PACK.length + SCHOOL_CQS_PACK.length;
    const expectedExams = uniqueExamIds.size;
    const expectedLessons =
      HSC_LESSONS_PACK.length + HSC2_LESSONS_PACK.length + SCHOOL_LESSONS_PACK.length;
    const expectedResources =
      HSC_RESOURCES_PACK.length + HSC2_RESOURCES_PACK.length + SCHOOL_RESOURCES_PACK.length;
    const expectedEngTasks =
      CLASS10_ENGLISH_TASKS_PACK.length + HSC2_ENGLISH_TASKS_PACK.length;

    if (
      subjCount.data().count < expectedSubjects ||
      bookCount.data().count < expectedBooks ||
      chapCount.data().count < expectedChapters ||
      mcqCount.data().count < expectedMcqs ||
      bqCount.data().count < expectedBoardQs ||
      cqCount.data().count < expectedCqs ||
      examCount.data().count < expectedExams ||
      lessonCount.data().count < expectedLessons ||
      resCount.data().count < expectedResources ||
      engCount.data().count < expectedEngTasks
    ) {
      await seedStarterHscCurriculum(actor);
    }
  } catch (err) {
    autoSeedStarted = false;
    console.warn('Auto starter seed skipped:', err);
  }
}

// -----------------------------------------------------------------------------
// Lessons, Video Lessons, Digital Library Resources
// -----------------------------------------------------------------------------

export async function fetchLessons(
  chapterId?: string,
  includeDrafts = false
): Promise<Lesson[]> {
  const path = 'lessons';
  try {
    const constraints = [];
    if (chapterId) constraints.push(where('chapterId', '==', chapterId));
    if (!includeDrafts) constraints.push(where('isPublished', '==', true));
    constraints.push(limit(300));
    const snap = await getDocs(query(collection(db, path), ...constraints));
    const items = snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          subjectId: x.subjectId,
          chapterId: x.chapterId,
          topicId: x.topicId || '',
          order: x.order ?? 1,
          titleBn: x.titleBn,
          titleEn: x.titleEn,
          contentMarkdown: x.contentMarkdown,
          keyPoints: Array.isArray(x.keyPoints) ? x.keyPoints : [],
          isPublished: Boolean(x.isPublished),
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        } as Lesson;
      });
    if (!includeDrafts) {
      const seen = new Set(items.map((l) => l.id));
      for (const l of HSC2_LESSONS_PACK) {
        if (l.isPublished && (!chapterId || l.chapterId === chapterId) && !seen.has(l.id)) {
          items.push({ ...l, topicId: l.topicId || '', createdAt: '', updatedAt: '' });
          seen.add(l.id);
        }
      }
    }
    return items.sort((a, b) => a.order - b.order);
  } catch (error) {
    if (!includeDrafts) {
      return HSC2_LESSONS_PACK.filter((l) => l.isPublished && (!chapterId || l.chapterId === chapterId))
        .map((l) => ({ ...l, topicId: l.topicId || '', createdAt: '', updatedAt: '' }))
        .sort((a, b) => a.order - b.order);
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertLesson(
  data: Omit<Lesson, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('lesson', data.titleEn || data.titleBn);
  const path = `lessons/${id}`;
  const payload = {
    id,
    subjectId: data.subjectId,
    chapterId: data.chapterId,
    topicId: (data.topicId || '').slice(0, 64),
    order: data.order,
    titleBn: data.titleBn.slice(0, 180),
    titleEn: data.titleEn.slice(0, 180),
    contentMarkdown: data.contentMarkdown.slice(0, 12000),
    keyPoints: (data.keyPoints || []).slice(0, 20),
    isPublished: data.isPublished,
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'lessons', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'lessons', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_LESSON' : 'UPDATE_LESSON',
      targetCollection: 'lessons',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} lesson ${data.titleEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteLesson(id: string, actor: { uid: string; email: string }) {
  const path = `lessons/${id}`;
  try {
    await deleteDoc(doc(db, 'lessons', id));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE_LESSON',
      targetCollection: 'lessons',
      targetId: id,
      summary: `Deleted lesson ${id}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchVideoLessons(
  subjectId?: string,
  includeDrafts = false
): Promise<VideoLesson[]> {
  const path = 'videos';
  try {
    const constraints = [];
    if (subjectId) constraints.push(where('subjectId', '==', subjectId));
    if (!includeDrafts) constraints.push(where('isPublished', '==', true));
    constraints.push(limit(300));
    const snap = await getDocs(query(collection(db, path), ...constraints));
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          subjectId: x.subjectId,
          chapterId: x.chapterId,
          topicId: x.topicId || '',
          order: x.order ?? 1,
          titleBn: x.titleBn,
          titleEn: x.titleEn,
          videoUrl: x.videoUrl,
          durationLabel: x.durationLabel || '',
          instructorName: x.instructorName || '',
          isPublished: Boolean(x.isPublished),
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        } as VideoLesson;
      })
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertVideoLesson(
  data: Omit<VideoLesson, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('video', data.titleEn || data.titleBn);
  const path = `videos/${id}`;
  const payload = {
    id,
    subjectId: data.subjectId,
    chapterId: data.chapterId,
    topicId: (data.topicId || '').slice(0, 64),
    order: data.order,
    titleBn: data.titleBn.slice(0, 180),
    titleEn: data.titleEn.slice(0, 180),
    videoUrl: data.videoUrl.slice(0, 500),
    durationLabel: (data.durationLabel || '').slice(0, 32),
    instructorName: (data.instructorName || '').slice(0, 120),
    isPublished: data.isPublished,
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'videos', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'videos', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_VIDEO' : 'UPDATE_VIDEO',
      targetCollection: 'videos',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} video ${data.titleEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteVideoLesson(id: string, actor: { uid: string; email: string }) {
  const path = `videos/${id}`;
  try {
    await deleteDoc(doc(db, 'videos', id));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE_VIDEO',
      targetCollection: 'videos',
      targetId: id,
      summary: `Deleted video ${id}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchLibraryResources(
  subjectId?: string,
  includeDrafts = false
): Promise<LibraryResource[]> {
  const path = 'resources';
  try {
    const constraints = [];
    if (subjectId) constraints.push(where('subjectId', '==', subjectId));
    if (!includeDrafts) constraints.push(where('isPublished', '==', true));
    constraints.push(limit(300));
    const snap = await getDocs(query(collection(db, path), ...constraints));
    const items = snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        subjectId: x.subjectId,
        chapterId: x.chapterId || '',
        resourceType: x.resourceType,
        titleBn: x.titleBn,
        titleEn: x.titleEn,
        summary: x.summary || '',
        contentOrUrl: x.contentOrUrl,
        isPublished: Boolean(x.isPublished),
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      } as LibraryResource;
    });
    if (!includeDrafts) {
      const seen = new Set(items.map((r) => r.id));
      for (const r of HSC2_RESOURCES_PACK) {
        if (r.isPublished && (!subjectId || r.subjectId === subjectId) && !seen.has(r.id)) {
          items.push({ ...r, chapterId: r.chapterId || '', createdAt: '', updatedAt: '' });
          seen.add(r.id);
        }
      }
    }
    return items;
  } catch (error) {
    if (!includeDrafts) {
      return HSC2_RESOURCES_PACK.filter((r) => r.isPublished && (!subjectId || r.subjectId === subjectId))
        .map((r) => ({ ...r, chapterId: r.chapterId || '', createdAt: '', updatedAt: '' }));
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertLibraryResource(
  data: Omit<LibraryResource, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('res', data.titleEn || data.titleBn);
  const path = `resources/${id}`;
  const payload = {
    id,
    subjectId: data.subjectId,
    chapterId: (data.chapterId || '').slice(0, 64),
    resourceType: data.resourceType,
    titleBn: data.titleBn.slice(0, 180),
    titleEn: data.titleEn.slice(0, 180),
    summary: (data.summary || '').slice(0, 600),
    contentOrUrl: data.contentOrUrl.slice(0, 15000),
    isPublished: data.isPublished,
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'resources', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'resources', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_RESOURCE' : 'UPDATE_RESOURCE',
      targetCollection: 'resources',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} library resource ${data.titleEn}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteLibraryResource(id: string, actor: { uid: string; email: string }) {
  const path = `resources/${id}`;
  try {
    await deleteDoc(doc(db, 'resources', id));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE_RESOURCE',
      targetCollection: 'resources',
      targetId: id,
      summary: `Deleted library resource ${id}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -----------------------------------------------------------------------------
// Doubt Solving System
// -----------------------------------------------------------------------------

export async function fetchDoubts(
  currentUid?: string,
  includeHiddenAdmin = false
): Promise<DoubtPost[]> {
  const path = 'doubts';
  try {
    if (includeHiddenAdmin) {
      const snap = await getDocs(query(collection(db, path), limit(150)));
      return snap.docs
        .map((d) => {
          const x = d.data();
          return {
            id: d.id,
            userId: x.userId,
            authorName: x.authorName,
            subjectId: x.subjectId,
            chapterId: x.chapterId || '',
            title: x.title,
            description: x.description,
            imageUrl: x.imageUrl || '',
            visibility: x.visibility,
            status: x.status,
            helpfulCount: x.helpfulCount ?? 0,
            replyCount: x.replyCount ?? 0,
            isHidden: Boolean(x.isHidden),
            createdAt: toIso(x.createdAt),
            updatedAt: toIso(x.updatedAt),
          } as DoubtPost;
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    const publicSnap = await getDocs(
      query(
        collection(db, path),
        where('visibility', '==', 'public'),
        where('isHidden', '==', false),
        limit(120)
      )
    );
    const map = new Map<string, DoubtPost>();
    for (const d of publicSnap.docs) {
      const x = d.data();
      map.set(d.id, {
        id: d.id,
        userId: x.userId,
        authorName: x.authorName,
        subjectId: x.subjectId,
        chapterId: x.chapterId || '',
        title: x.title,
        description: x.description,
        imageUrl: x.imageUrl || '',
        visibility: x.visibility,
        status: x.status,
        helpfulCount: x.helpfulCount ?? 0,
        replyCount: x.replyCount ?? 0,
        isHidden: Boolean(x.isHidden),
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      });
    }
    if (currentUid) {
      const ownSnap = await getDocs(
        query(collection(db, path), where('userId', '==', currentUid), limit(80))
      );
      for (const d of ownSnap.docs) {
        const x = d.data();
        map.set(d.id, {
          id: d.id,
          userId: x.userId,
          authorName: x.authorName,
          subjectId: x.subjectId,
          chapterId: x.chapterId || '',
          title: x.title,
          description: x.description,
          imageUrl: x.imageUrl || '',
          visibility: x.visibility,
          status: x.status,
          helpfulCount: x.helpfulCount ?? 0,
          replyCount: x.replyCount ?? 0,
          isHidden: Boolean(x.isHidden),
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createDoubtPost(input: {
  userId: string;
  authorName: string;
  subjectId: string;
  chapterId?: string;
  title: string;
  description: string;
  imageUrl?: string;
  visibility: 'public' | 'private';
}) {
  const path = 'doubts';
  try {
    const ref = await addDoc(collection(db, path), {
      userId: input.userId,
      authorName: input.authorName.slice(0, 120),
      subjectId: input.subjectId.slice(0, 64),
      chapterId: (input.chapterId || '').slice(0, 64),
      title: input.title.trim().slice(0, 180),
      description: input.description.trim().slice(0, 4000),
      ...(input.imageUrl ? { imageUrl: input.imageUrl.slice(0, 290000) } : {}),
      visibility: input.visibility,
      status: 'open',
      helpfulCount: 0,
      replyCount: 0,
      isHidden: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateDoubtStatusOrVisibility(
  doubtId: string,
  updates: Partial<Pick<DoubtPost, 'status' | 'visibility' | 'isHidden'>>
) {
  const path = `doubts/${doubtId}`;
  try {
    await updateDoc(doc(db, 'doubts', doubtId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function incrementDoubtHelpful(doubtId: string, currentCount: number) {
  const path = `doubts/${doubtId}`;
  try {
    await updateDoc(doc(db, 'doubts', doubtId), {
      helpfulCount: currentCount + 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDoubtPost(doubtId: string) {
  const path = `doubts/${doubtId}`;
  try {
    await deleteDoc(doc(db, 'doubts', doubtId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchDoubtReplies(doubtId: string): Promise<DoubtReply[]> {
  const path = 'doubt_replies';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('doubtId', '==', doubtId), limit(100))
    );
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          doubtId: x.doubtId,
          doubtVisibility: x.doubtVisibility,
          userId: x.userId,
          authorName: x.authorName,
          authorRole: x.authorRole,
          body: x.body,
          helpfulCount: x.helpfulCount ?? 0,
          isAccepted: Boolean(x.isAccepted),
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        } as DoubtReply;
      })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addDoubtReply(input: {
  doubtId: string;
  doubtVisibility: 'public' | 'private';
  currentReplyCount: number;
  userId: string;
  authorName: string;
  authorRole: 'student' | 'mentor' | 'admin' | 'teacher';
  body: string;
}) {
  const path = 'doubt_replies';
  try {
    const ref = await addDoc(collection(db, path), {
      doubtId: input.doubtId,
      doubtVisibility: input.doubtVisibility,
      userId: input.userId,
      authorName: input.authorName.slice(0, 120),
      authorRole: input.authorRole,
      body: input.body.trim().slice(0, 4000),
      helpfulCount: 0,
      isAccepted: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'doubts', input.doubtId), {
      replyCount: input.currentReplyCount + 1,
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markDoubtReplyAccepted(replyId: string, doubtId: string) {
  const path = `doubt_replies/${replyId}`;
  try {
    await updateDoc(doc(db, 'doubt_replies', replyId), {
      isAccepted: true,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'doubts', doubtId), {
      status: 'solved',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// -----------------------------------------------------------------------------
// Student Community Posts & Comments
// -----------------------------------------------------------------------------

export async function fetchCommunityPosts(includeHiddenAdmin = false): Promise<CommunityPost[]> {
  const path = 'community_posts';
  try {
    const q = includeHiddenAdmin
      ? query(collection(db, path), limit(150))
      : query(collection(db, path), where('isHidden', '==', false), limit(120));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          userId: x.userId,
          authorName: x.authorName,
          groupTag: x.groupTag,
          subjectId: x.subjectId || '',
          title: x.title,
          body: x.body,
          likesCount: x.likesCount ?? 0,
          commentCount: x.commentCount ?? 0,
          isHidden: Boolean(x.isHidden),
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        } as CommunityPost;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCommunityPost(input: {
  userId: string;
  authorName: string;
  groupTag: CommunityGroupTag;
  subjectId?: string;
  title: string;
  body: string;
}) {
  const path = 'community_posts';
  try {
    const ref = await addDoc(collection(db, path), {
      userId: input.userId,
      authorName: input.authorName.slice(0, 120),
      groupTag: input.groupTag,
      subjectId: (input.subjectId || '').slice(0, 64),
      title: input.title.trim().slice(0, 180),
      body: input.body.trim().slice(0, 4000),
      likesCount: 0,
      commentCount: 0,
      isHidden: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function likeCommunityPost(postId: string, currentLikes: number) {
  const path = `community_posts/${postId}`;
  try {
    await updateDoc(doc(db, 'community_posts', postId), {
      likesCount: currentLikes + 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function setCommunityPostHidden(postId: string, isHidden: boolean) {
  const path = `community_posts/${postId}`;
  try {
    await updateDoc(doc(db, 'community_posts', postId), {
      isHidden,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCommunityPost(postId: string) {
  const path = `community_posts/${postId}`;
  try {
    await deleteDoc(doc(db, 'community_posts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCommunityComments(postId: string): Promise<CommunityComment[]> {
  const path = 'community_comments';
  try {
    const snap = await getDocs(
      query(
        collection(db, path),
        where('postId', '==', postId),
        where('isHidden', '==', false),
        limit(100)
      )
    );
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          postId: x.postId,
          userId: x.userId,
          authorName: x.authorName,
          body: x.body,
          isHidden: Boolean(x.isHidden),
          createdAt: toIso(x.createdAt),
        } as CommunityComment;
      })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addCommunityComment(input: {
  postId: string;
  currentCommentCount: number;
  userId: string;
  authorName: string;
  body: string;
}) {
  const path = 'community_comments';
  try {
    const ref = await addDoc(collection(db, path), {
      postId: input.postId,
      userId: input.userId,
      authorName: input.authorName.slice(0, 120),
      body: input.body.trim().slice(0, 2000),
      isHidden: false,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'community_posts', input.postId), {
      commentCount: input.currentCommentCount + 1,
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// -----------------------------------------------------------------------------
// Question & Content Moderation Reports
// -----------------------------------------------------------------------------

export async function submitContentReport(input: {
  reporterUid: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: string;
  details: string;
}) {
  const path = 'reports';
  try {
    const ref = await addDoc(collection(db, path), {
      reporterUid: input.reporterUid,
      targetType: input.targetType,
      targetId: input.targetId.slice(0, 128),
      reason: input.reason.trim().slice(0, 180),
      details: input.details.trim().slice(0, 1000),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllReportsAdmin(): Promise<ContentReport[]> {
  const path = 'reports';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          reporterUid: x.reporterUid,
          targetType: x.targetType,
          targetId: x.targetId,
          reason: x.reason,
          details: x.details || '',
          status: x.status,
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        } as ContentReport;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateReportStatusAdmin(
  reportId: string,
  status: 'open' | 'resolved' | 'dismissed',
  actor: { uid: string; email: string }
) {
  const path = `reports/${reportId}`;
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      status,
      updatedAt: serverTimestamp(),
    });
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'UPDATE_REPORT_STATUS',
      targetCollection: 'reports',
      targetId: reportId,
      summary: `Marked report ${reportId} as ${status}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// -----------------------------------------------------------------------------
// Daily Study Tasks & Platform Settings
// -----------------------------------------------------------------------------

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function fetchOrInitDailyTask(userId: string): Promise<DailyTaskLog> {
  const dateKey = getTodayDateKey();
  const docId = `${userId}_${dateKey}`;
  const path = `daily_tasks/${docId}`;
  try {
    const ref = doc(db, 'daily_tasks', docId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const x = snap.data();
      return {
        id: snap.id,
        userId: x.userId,
        dateKey: x.dateKey,
        mcqTarget: x.mcqTarget ?? 20,
        mcqDone: x.mcqDone ?? 0,
        lessonTarget: x.lessonTarget ?? 2,
        lessonDone: x.lessonDone ?? 0,
        revisionDone: Boolean(x.revisionDone),
        examDone: Boolean(x.examDone),
        completedVideoIds: Array.isArray(x.completedVideoIds) ? x.completedVideoIds : [],
        completedLessonIds: Array.isArray(x.completedLessonIds) ? x.completedLessonIds : [],
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      };
    }
    await setDoc(ref, {
      userId,
      dateKey,
      mcqTarget: 20,
      mcqDone: 0,
      lessonTarget: 2,
      lessonDone: 0,
      revisionDone: false,
      examDone: false,
      completedVideoIds: [],
      completedLessonIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: docId,
      userId,
      dateKey,
      mcqTarget: 20,
      mcqDone: 0,
      lessonTarget: 2,
      lessonDone: 0,
      revisionDone: false,
      examDone: false,
      completedVideoIds: [],
      completedLessonIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateDailyTaskLog(
  userId: string,
  updates: Partial<
    Pick<
      DailyTaskLog,
      | 'mcqTarget'
      | 'mcqDone'
      | 'lessonTarget'
      | 'lessonDone'
      | 'revisionDone'
      | 'examDone'
      | 'completedVideoIds'
      | 'completedLessonIds'
    >
  >
) {
  const existing = await fetchOrInitDailyTask(userId);
  const path = `daily_tasks/${existing.id}`;
  try {
    await updateDoc(doc(db, 'daily_tasks', existing.id), {
      mcqTarget: updates.mcqTarget ?? existing.mcqTarget,
      mcqDone: updates.mcqDone ?? existing.mcqDone,
      lessonTarget: updates.lessonTarget ?? existing.lessonTarget,
      lessonDone: updates.lessonDone ?? existing.lessonDone,
      revisionDone: updates.revisionDone ?? existing.revisionDone,
      examDone: updates.examDone ?? existing.examDone,
      completedVideoIds: (updates.completedVideoIds ?? existing.completedVideoIds).slice(0, 100),
      completedLessonIds: (updates.completedLessonIds ?? existing.completedLessonIds).slice(0, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAppSettings(): Promise<AppSettings> {
  const path = 'app_settings/global';
  try {
    const snap = await getDoc(doc(db, 'app_settings', 'global'));
    if (snap.exists()) {
      const x = snap.data();
      return {
        id: snap.id,
        featuredBannerBn: x.featuredBannerBn || '',
        featuredBannerEn: x.featuredBannerEn || '',
        allowCommunityPosting: x.allowCommunityPosting ?? true,
        allowPublicDoubts: x.allowPublicDoubts ?? true,
        maintenanceNotice: x.maintenanceNotice || '',
        updatedBy: x.updatedBy || '',
        updatedAt: toIso(x.updatedAt),
      };
    }
  } catch {
    // Public fallback if uncreated yet
  }
  return {
    id: 'global',
    featuredBannerBn: '',
    featuredBannerEn: '',
    allowCommunityPosting: true,
    allowPublicDoubts: true,
    maintenanceNotice: '',
    updatedBy: '',
    updatedAt: '',
  };
}

export async function saveAppSettings(
  data: Omit<AppSettings, 'id' | 'updatedBy' | 'updatedAt'>,
  actor: { uid: string; email: string }
) {
  const path = 'app_settings/global';
  try {
    await setDoc(doc(db, 'app_settings', 'global'), {
      featuredBannerBn: data.featuredBannerBn.slice(0, 300),
      featuredBannerEn: data.featuredBannerEn.slice(0, 300),
      allowCommunityPosting: Boolean(data.allowCommunityPosting),
      allowPublicDoubts: Boolean(data.allowPublicDoubts),
      maintenanceNotice: data.maintenanceNotice.slice(0, 500),
      updatedBy: actor.uid,
      updatedAt: serverTimestamp(),
    });
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'UPDATE_APP_SETTINGS',
      targetCollection: 'app_settings',
      targetId: 'global',
      summary: 'Updated global platform settings and announcements',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// -----------------------------------------------------------------------------
// Admin Bulk MCQ Import & JSON Backup Export
// -----------------------------------------------------------------------------

export interface BulkMcqInputItem {
  questionText: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation?: string;
  wrongOptionReasons?: [string, string, string, string];
  formulaHint?: string;
  questionTypeTag?: QuestionTypeTag;
  sourceCategory?: QuestionSourceBucket;
  subjectId: string;
  chapterId: string;
  bookId?: string;
  topicId?: string;
  classId?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  source?: string;
  verificationStatus?: 'verified' | 'pending' | 'draft';
}

export async function bulkImportMcqQuestions(
  items: BulkMcqInputItem[],
  actor: { uid: string; email: string }
): Promise<number> {
  if (items.length === 0) return 0;
  const CHUNK_SIZE = 300;
  let imported = 0;
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    const slice = items.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const item of slice) {
      const ref = doc(collection(db, 'questions'));
      batch.set(
        ref,
        stripUndefinedFields({
          questionText: item.questionText.trim().slice(0, 1500),
          options: [
            item.options[0].trim().slice(0, 400),
            item.options[1].trim().slice(0, 400),
            item.options[2].trim().slice(0, 400),
            item.options[3].trim().slice(0, 400),
          ],
          correctIndex: item.correctIndex,
          explanation: (item.explanation || '').trim().slice(0, 2000),
          wrongOptionReasons: item.wrongOptionReasons?.map((r) => r.trim().slice(0, 400)),
          formulaHint: item.formulaHint?.trim().slice(0, 400),
          questionTypeTag: item.questionTypeTag,
          sourceCategory: item.sourceCategory || 'practice',
          subjectId: item.subjectId,
          chapterId: item.chapterId,
          bookId: item.bookId?.slice(0, 64),
          topicId: (item.topicId || '').slice(0, 64),
          classId: item.classId?.slice(0, 32),
          difficulty: item.difficulty || 'medium',
          source: (item.source || 'Bulk Import').slice(0, 180),
          verificationStatus: item.verificationStatus || 'pending',
          isPublished: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
      imported++;
    }
    await batch.commit();
  }

  await logAdminAudit({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: 'BULK_IMPORT_MCQS',
    targetCollection: 'questions',
    targetId: 'bulk-batch',
    summary: `Bulk imported ${imported} MCQ questions`,
  });
  return imported;
}

export async function bulkImportCqQuestions(
  items: Omit<CqQuestion, 'id' | 'createdAt' | 'updatedAt' | 'isPublished'>[],
  actor: { uid: string; email: string }
): Promise<number> {
  if (items.length === 0) return 0;
  const CHUNK_SIZE = 200;
  let imported = 0;
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    const slice = items.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const item of slice) {
      const ref = doc(collection(db, 'cq_questions'));
      batch.set(
        ref,
        stripUndefinedFields({
          stem: item.stem.slice(0, 3000),
          partKa: item.partKa.slice(0, 600),
          partKha: item.partKha.slice(0, 600),
          partGa: item.partGa.slice(0, 800),
          partGha: item.partGha.slice(0, 800),
          modelAnswerKa: item.modelAnswerKa.slice(0, 1500),
          modelAnswerKha: item.modelAnswerKha.slice(0, 2000),
          modelAnswerGa: item.modelAnswerGa.slice(0, 3000),
          modelAnswerGha: item.modelAnswerGha.slice(0, 3500),
          markingGuideline: (item.markingGuideline || 'ক=১, খ=২, গ=৩, ঘ=৪').slice(0, 2000),
          marksBreakdown: item.marksBreakdown || [1, 2, 3, 4],
          writingGuidelines: item.writingGuidelines?.slice(0, 2000),
          rubricCriteria: item.rubricCriteria?.slice(0, 8),
          subjectId: item.subjectId,
          chapterId: item.chapterId,
          bookId: item.bookId,
          classId: item.classId,
          source: (item.source || 'Bulk Import').slice(0, 180),
          sourceCategory: item.sourceCategory,
          verificationStatus: item.verificationStatus || 'pending',
          isPublished: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
      imported++;
    }
    await batch.commit();
  }
  await logAdminAudit({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: 'BULK_IMPORT_CQS',
    targetCollection: 'cq_questions',
    targetId: 'bulk-batch',
    summary: `Bulk imported ${imported} CQ questions`,
  });
  return imported;
}

export async function bulkImportBoardQuestions(
  items: Omit<BoardQuestion, 'id' | 'createdAt'>[],
  actor: { uid: string; email: string }
): Promise<number> {
  if (items.length === 0) return 0;
  const CHUNK_SIZE = 200;
  let imported = 0;
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    const slice = items.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const item of slice) {
      const ref = doc(collection(db, 'board_questions'));
      batch.set(
        ref,
        stripUndefinedFields({
          board: item.board,
          year: item.year,
          classId: item.classId,
          groupId: item.groupId,
          subjectId: item.subjectId,
          chapterId: (item.chapterId || '').slice(0, 64),
          topicId: item.topicId ? item.topicId.slice(0, 64) : undefined,
          unitLabel: item.unitLabel?.slice(0, 80),
          questionType: item.questionType,
          content: item.content.slice(0, 4000),
          source: item.source.slice(0, 180),
          sourceCategory: item.sourceCategory || 'board',
          verificationStatus: item.verificationStatus || 'verified',
          isPublished: item.isPublished ?? true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
      imported++;
    }
    await batch.commit();
  }
  await logAdminAudit({
    actorUid: actor.uid,
    actorEmail: actor.email,
    action: 'BULK_IMPORT_BOARD_QS',
    targetCollection: 'board_questions',
    targetId: 'bulk-batch',
    summary: `Bulk imported ${imported} board questions`,
  });
  return imported;
}

export async function exportFullCurriculumBackup() {
  const [subjects, chapters, topics, lessons, videos, resources, mcqs, cqs, exams, boardQs, notices] =
    await Promise.all([
      fetchSubjects(true),
      fetchChapters(undefined, true),
      fetchTopics(undefined, true),
      fetchLessons(undefined, true),
      fetchVideoLessons(undefined, true),
      fetchLibraryResources(undefined, true),
      fetchMcqQuestions({ includeDrafts: true }),
      fetchCqQuestions({ includeDrafts: true }),
      fetchExams(true),
      fetchBoardQuestions(true),
      fetchNotices(true),
    ]);

  return {
    exportedAt: new Date().toISOString(),
    platform: 'RH Learn',
    counts: {
      subjects: subjects.length,
      chapters: chapters.length,
      topics: topics.length,
      lessons: lessons.length,
      videos: videos.length,
      resources: resources.length,
      questions: mcqs.length,
      cqQuestions: cqs.length,
      exams: exams.length,
      boardQuestions: boardQs.length,
      notices: notices.length,
    },
    data: {
      subjects,
      chapters,
      topics,
      lessons,
      videos,
      resources,
      questions: mcqs,
      cqQuestions: cqs,
      exams,
      boardQuestions: boardQs,
      notices,
    },
  };
}

// -----------------------------------------------------------------------------
// Per-Class Progress Preservation (Switch Class 6-12 Without Losing History)
// -----------------------------------------------------------------------------

export async function fetchUserClassProgress(
  userId: string,
  classId: AcademicClassId
): Promise<UserClassProgress | null> {
  const docId = `${userId}_${classId}`;
  try {
    const snap = await getDoc(doc(db, 'user_class_progress', docId));
    if (!snap.exists()) return null;
    const x = snap.data();
    return {
      id: snap.id,
      userId: x.userId,
      classId: x.classId,
      groupId: x.groupId,
      selectedSubjectIds: Array.isArray(x.selectedSubjectIds) ? x.selectedSubjectIds : [],
      xp: x.xp ?? 0,
      totalAttempted: x.totalAttempted ?? 0,
      totalCorrect: x.totalCorrect ?? 0,
      createdAt: toIso(x.createdAt || x.updatedAt),
      updatedAt: toIso(x.updatedAt),
    };
  } catch {
    return null;
  }
}

export async function saveUserClassProgress(params: {
  userId: string;
  classId: AcademicClassId;
  groupId: HscGroupId;
  selectedSubjectIds: string[];
  xp?: number;
  totalAttempted?: number;
  totalCorrect?: number;
}) {
  const docId = `${params.userId}_${params.classId}`;
  try {
    const ref = doc(db, 'user_class_progress', docId);
    const snap = await getDoc(ref);
    const safeSubjects = params.selectedSubjectIds.slice(0, 15);
    if (snap.exists()) {
      await updateDoc(ref, {
        groupId: params.groupId,
        selectedSubjectIds: safeSubjects,
        ...(typeof params.xp === 'number' ? { xp: Math.max(0, Math.round(params.xp)) } : {}),
        ...(typeof params.totalAttempted === 'number'
          ? { totalAttempted: Math.max(0, Math.round(params.totalAttempted)) }
          : {}),
        ...(typeof params.totalCorrect === 'number'
          ? { totalCorrect: Math.max(0, Math.round(params.totalCorrect)) }
          : {}),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: params.userId,
        classId: params.classId,
        groupId: params.groupId,
        selectedSubjectIds: safeSubjects,
        xp: Math.max(0, Math.round(params.xp || 0)),
        totalAttempted: Math.max(0, Math.round(params.totalAttempted || 0)),
        totalCorrect: Math.max(0, Math.round(params.totalCorrect || 0)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    console.warn('saveUserClassProgress skipped:', err);
  }
}

// -----------------------------------------------------------------------------
// Teacher Portal: Assignments & Student Grading
// -----------------------------------------------------------------------------

export async function fetchAssignments(includeDrafts = false): Promise<TeacherAssignment[]> {
  const path = 'assignments';
  try {
    const q = includeDrafts
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('isPublished', '==', true), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          teacherUid: x.teacherUid,
          teacherName: x.teacherName,
          classId: x.classId,
          groupId: x.groupId,
          subjectId: x.subjectId,
          title: x.title,
          instructions: x.instructions,
          dueDate: x.dueDate,
          maxScore: x.maxScore ?? 10,
          isPublished: Boolean(x.isPublished),
          createdAt: toIso(x.createdAt),
        } as TeacherAssignment;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertAssignment(
  data: Omit<TeacherAssignment, 'createdAt'>,
  isNew: boolean
) {
  const id = data.id || makeSlugId('asgn', data.title);
  const path = `assignments/${id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'assignments', id), {
        id,
        teacherUid: data.teacherUid,
        teacherName: data.teacherName.slice(0, 120),
        classId: data.classId,
        groupId: data.groupId,
        subjectId: data.subjectId.slice(0, 64),
        title: data.title.slice(0, 180),
        instructions: data.instructions.slice(0, 3000),
        dueDate: data.dueDate.slice(0, 32),
        maxScore: Math.max(1, Math.min(500, data.maxScore)),
        isPublished: data.isPublished,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'assignments', id), {
        classId: data.classId,
        groupId: data.groupId,
        subjectId: data.subjectId.slice(0, 64),
        title: data.title.slice(0, 180),
        instructions: data.instructions.slice(0, 3000),
        dueDate: data.dueDate.slice(0, 32),
        maxScore: Math.max(1, Math.min(500, data.maxScore)),
        isPublished: data.isPublished,
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAssignment(id: string) {
  const path = `assignments/${id}`;
  try {
    await deleteDoc(doc(db, 'assignments', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAssignmentSubmissions(params: {
  userId?: string;
  isTeacherOrAdmin?: boolean;
}): Promise<AssignmentSubmission[]> {
  const path = 'assignment_submissions';
  try {
    const q = params.isTeacherOrAdmin
      ? query(collection(db, path), limit(150))
      : query(collection(db, path), where('userId', '==', params.userId || ''), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        assignmentId: x.assignmentId,
        userId: x.userId,
        studentName: x.studentName,
        answerText: x.answerText,
        status: x.status,
        score: x.score,
        teacherFeedback: x.teacherFeedback || '',
        gradedBy: x.gradedBy || '',
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      } as AssignmentSubmission;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitAssignmentAnswer(params: {
  assignmentId: string;
  userId: string;
  studentName: string;
  answerText: string;
}) {
  const docId = `${params.assignmentId}_${params.userId}`;
  const path = `assignment_submissions/${docId}`;
  try {
    const ref = doc(db, 'assignment_submissions', docId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        answerText: params.answerText.trim().slice(0, 8000),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        assignmentId: params.assignmentId,
        userId: params.userId,
        studentName: params.studentName.slice(0, 120),
        answerText: params.answerText.trim().slice(0, 8000),
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function gradeAssignmentSubmission(params: {
  submissionId: string;
  score: number;
  teacherFeedback: string;
  gradedBy: string;
}) {
  const path = `assignment_submissions/${params.submissionId}`;
  try {
    await updateDoc(doc(db, 'assignment_submissions', params.submissionId), {
      status: 'graded',
      score: Math.max(0, Math.min(500, params.score)),
      teacherFeedback: params.teacherFeedback.trim().slice(0, 2000),
      gradedBy: params.gradedBy,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// -----------------------------------------------------------------------------
// Study Planner, Routine, Personal Notes & Mistake Notebook
// -----------------------------------------------------------------------------

export async function fetchStudyPlans(userId: string): Promise<StudyPlanItem[]> {
  const path = 'study_plans';
  try {
    const snap = await getDocs(query(collection(db, path), where('userId', '==', userId), limit(150)));
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        userId: x.userId,
        classId: x.classId,
        planType: x.planType,
        title: x.title,
        subjectId: x.subjectId || '',
        scheduleDay: x.scheduleDay || '',
        timeSlot: x.timeSlot || '',
        targetDate: x.targetDate || '',
        isCompleted: Boolean(x.isCompleted),
        createdAt: toIso(x.createdAt),
      } as StudyPlanItem;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createStudyPlanItem(input: Omit<StudyPlanItem, 'id' | 'createdAt'>) {
  const path = 'study_plans';
  try {
    const ref = await addDoc(collection(db, path), {
      userId: input.userId,
      classId: input.classId,
      planType: input.planType,
      title: input.title.trim().slice(0, 180),
      subjectId: (input.subjectId || '').slice(0, 64),
      scheduleDay: (input.scheduleDay || '').slice(0, 32),
      timeSlot: (input.timeSlot || '').slice(0, 64),
      targetDate: (input.targetDate || '').slice(0, 32),
      isCompleted: Boolean(input.isCompleted),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleStudyPlanComplete(planId: string, nextDone: boolean) {
  const path = `study_plans/${planId}`;
  try {
    await updateDoc(doc(db, 'study_plans', planId), {
      isCompleted: nextDone,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudyPlanItem(planId: string) {
  const path = `study_plans/${planId}`;
  try {
    await deleteDoc(doc(db, 'study_plans', planId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPersonalNotes(userId: string): Promise<PersonalNoteItem[]> {
  const path = 'personal_notes';
  try {
    const snap = await getDocs(query(collection(db, path), where('userId', '==', userId), limit(150)));
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          userId: x.userId,
          classId: x.classId,
          subjectId: x.subjectId || '',
          noteType: x.noteType,
          title: x.title,
          content: x.content,
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        } as PersonalNoteItem;
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePersonalNote(input: Omit<PersonalNoteItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) {
  const path = 'personal_notes';
  try {
    if (input.id) {
      await updateDoc(doc(db, path, input.id), {
        subjectId: (input.subjectId || '').slice(0, 64),
        noteType: input.noteType,
        title: input.title.trim().slice(0, 180),
        content: input.content.trim().slice(0, 8000),
        updatedAt: serverTimestamp(),
      });
      return input.id;
    }
    const ref = await addDoc(collection(db, path), {
      userId: input.userId,
      classId: input.classId,
      subjectId: (input.subjectId || '').slice(0, 64),
      noteType: input.noteType,
      title: input.title.trim().slice(0, 180),
      content: input.content.trim().slice(0, 8000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePersonalNote(noteId: string) {
  const path = `personal_notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'personal_notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -----------------------------------------------------------------------------
// Study Groups, Live Polls & Support Tickets
// -----------------------------------------------------------------------------

export async function fetchStudyGroups(includeHidden = false): Promise<StudyGroupRoom[]> {
  const path = 'study_groups';
  try {
    const q = includeHidden
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('isHidden', '==', false), limit(80));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          creatorUid: x.creatorUid,
          creatorName: x.creatorName,
          classId: x.classId,
          groupId: x.groupId,
          name: x.name,
          description: x.description,
          memberIds: Array.isArray(x.memberIds) ? x.memberIds : [],
          pollQuestion: x.pollQuestion || '',
          pollOptions: Array.isArray(x.pollOptions) ? x.pollOptions : [],
          pollVotes: (x.pollVotes as Record<string, number>) || {},
          challengeTarget: x.challengeTarget || '',
          isHidden: Boolean(x.isHidden),
          createdAt: toIso(x.createdAt),
        } as StudyGroupRoom;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createStudyGroup(input: {
  creatorUid: string;
  creatorName: string;
  classId: string;
  groupId: HscGroupId;
  name: string;
  description: string;
  pollQuestion?: string;
  pollOptions?: string[];
  challengeTarget?: string;
}) {
  const path = 'study_groups';
  try {
    const ref = await addDoc(collection(db, path), {
      creatorUid: input.creatorUid,
      creatorName: input.creatorName.slice(0, 120),
      classId: input.classId,
      groupId: input.groupId,
      name: input.name.trim().slice(0, 140),
      description: input.description.trim().slice(0, 1000),
      memberIds: [input.creatorUid],
      pollQuestion: (input.pollQuestion || '').slice(0, 240),
      pollOptions: (input.pollOptions || []).slice(0, 6),
      pollVotes: {},
      challengeTarget: (input.challengeTarget || '').slice(0, 200),
      isHidden: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function joinStudyGroup(groupRoomId: string, memberIds: string[], userId: string) {
  const path = `study_groups/${groupRoomId}`;
  try {
    const updated = Array.from(new Set([...memberIds, userId])).slice(0, 100);
    await updateDoc(doc(db, 'study_groups', groupRoomId), {
      memberIds: updated,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function voteStudyGroupPoll(
  groupRoomId: string,
  pollVotes: Record<string, number>,
  userId: string,
  optionIndex: number
) {
  const path = `study_groups/${groupRoomId}`;
  try {
    const nextVotes = { ...pollVotes, [userId]: optionIndex };
    await updateDoc(doc(db, 'study_groups', groupRoomId), {
      pollVotes: nextVotes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function setStudyGroupHidden(groupRoomId: string, isHidden: boolean) {
  const path = `study_groups/${groupRoomId}`;
  try {
    await updateDoc(doc(db, 'study_groups', groupRoomId), {
      isHidden,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchSupportTickets(params: {
  userId?: string;
  isSupportStaff?: boolean;
}): Promise<SupportTicket[]> {
  const path = 'support_tickets';
  try {
    const q = params.isSupportStaff
      ? query(collection(db, path), limit(150))
      : query(collection(db, path), where('userId', '==', params.userId || ''), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          userId: x.userId,
          userName: x.userName,
          userEmail: x.userEmail,
          category: x.category,
          subject: x.subject,
          message: x.message,
          status: x.status,
          staffReply: x.staffReply || '',
          repliedBy: x.repliedBy || '',
          createdAt: toIso(x.createdAt),
          updatedAt: toIso(x.updatedAt),
        } as SupportTicket;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createSupportTicket(input: {
  userId: string;
  userName: string;
  userEmail: string;
  category: 'technical' | 'content' | 'account' | 'other';
  subject: string;
  message: string;
}) {
  const path = 'support_tickets';
  try {
    const ref = await addDoc(collection(db, path), {
      userId: input.userId,
      userName: input.userName.slice(0, 120),
      userEmail: input.userEmail.slice(0, 180),
      category: input.category,
      subject: input.subject.trim().slice(0, 180),
      message: input.message.trim().slice(0, 3000),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function replySupportTicket(params: {
  ticketId: string;
  status: 'open' | 'in_progress' | 'resolved';
  staffReply: string;
  repliedBy: string;
}) {
  const path = `support_tickets/${params.ticketId}`;
  try {
    await updateDoc(doc(db, 'support_tickets', params.ticketId), {
      status: params.status,
      staffReply: params.staffReply.trim().slice(0, 3000),
      repliedBy: params.repliedBy,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// -----------------------------------------------------------------------------
// Referrals, Parent Read-Only Portal, Attendance & Security Logs
// -----------------------------------------------------------------------------

export async function claimReferralRecord(params: {
  referrerCode: string;
  referrerUid: string;
  referredUid: string;
  deviceHash: string;
}) {
  const path = `referrals/${params.referredUid}`;
  try {
    await setDoc(doc(db, 'referrals', params.referredUid), {
      referrerCode: params.referrerCode.slice(0, 24),
      referrerUid: params.referrerUid,
      referredUid: params.referredUid,
      deviceHash: params.deviceHash.slice(0, 128),
      status: 'verified',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyReferrals(userId: string): Promise<ReferralRecord[]> {
  const path = 'referrals';
  try {
    const snap = await getDocs(query(collection(db, path), where('referrerUid', '==', userId), limit(100)));
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        referrerCode: x.referrerCode,
        referrerUid: x.referrerUid,
        referredUid: x.referredUid,
        deviceHash: x.deviceHash,
        status: x.status,
        createdAt: toIso(x.createdAt),
      } as ReferralRecord;
    });
  } catch {
    return [];
  }
}

export async function generateOrSyncParentLink(params: {
  studentUid: string;
  studentName: string;
  linkCode: string;
  classId: AcademicClassId;
  groupId: HscGroupId;
  academicYear: AcademicYear;
  streakDays: number;
  xp: number;
  totalSolved: number;
  totalCorrect: number;
  attendanceDays: number;
  recentScoresSummary: string;
}) {
  const code = params.linkCode.replace(/[^a-zA-Z0-9_-]/g, '').toUpperCase();
  try {
    const linkRef = doc(db, 'parent_links', code);
    const linkSnap = await getDoc(linkRef);
    if (!linkSnap.exists()) {
      await setDoc(linkRef, {
        linkCode: code,
        studentUid: params.studentUid,
        studentName: params.studentName.slice(0, 120),
        classId: params.classId,
        groupId: params.groupId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(linkRef, {
        studentName: params.studentName.slice(0, 120),
        classId: params.classId,
        groupId: params.groupId,
        updatedAt: serverTimestamp(),
      });
    }

    const snapRef = doc(db, 'parent_snapshots', params.studentUid);
    const snapDoc = await getDoc(snapRef);
    const snapshotBody = {
      studentUid: params.studentUid,
      linkCode: code,
      displayName: params.studentName.slice(0, 120),
      classId: params.classId,
      groupId: params.groupId,
      academicYear: params.academicYear,
      streakDays: Math.max(0, Math.round(params.streakDays)),
      xp: Math.max(0, Math.round(params.xp)),
      totalSolved: Math.max(0, Math.round(params.totalSolved)),
      totalCorrect: Math.min(Math.max(0, Math.round(params.totalSolved)), Math.max(0, Math.round(params.totalCorrect))),
      attendanceDays: Math.max(0, Math.round(params.attendanceDays)),
      recentScoresSummary: params.recentScoresSummary.slice(0, 1000),
      updatedAt: serverTimestamp(),
    };
    if (snapDoc.exists()) {
      await updateDoc(snapRef, snapshotBody);
    } else {
      await setDoc(snapRef, {
        ...snapshotBody,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    console.warn('Parent snapshot sync skipped:', err);
  }
}

export async function lookupParentLink(linkCode: string): Promise<ParentLinkRecord | null> {
  const cleanCode = linkCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!cleanCode) return null;
  try {
    const snap = await getDoc(doc(db, 'parent_links', cleanCode));
    if (!snap.exists()) return null;
    const x = snap.data();
    return {
      linkCode: x.linkCode,
      studentUid: x.studentUid,
      studentName: x.studentName,
      classId: x.classId,
      groupId: x.groupId,
      createdAt: toIso(x.createdAt),
      updatedAt: toIso(x.updatedAt),
    };
  } catch {
    return null;
  }
}

export async function fetchParentSnapshot(studentUid: string): Promise<ParentSnapshot | null> {
  try {
    const snap = await getDoc(doc(db, 'parent_snapshots', studentUid));
    if (!snap.exists()) return null;
    const x = snap.data();
    return {
      studentUid: x.studentUid,
      linkCode: x.linkCode,
      displayName: x.displayName,
      classId: x.classId,
      groupId: x.groupId,
      academicYear: x.academicYear,
      streakDays: x.streakDays ?? 0,
      xp: x.xp ?? 0,
      totalSolved: x.totalSolved ?? 0,
      totalCorrect: x.totalCorrect ?? 0,
      attendanceDays: x.attendanceDays ?? 0,
      recentScoresSummary: x.recentScoresSummary || '',
      createdAt: toIso(x.createdAt || x.updatedAt),
      updatedAt: toIso(x.updatedAt),
    };
  } catch {
    return null;
  }
}

export async function checkInDailyAttendance(params: {
  userId: string;
  classId: string;
  minutesLogged?: number;
  checkInNote?: string;
}): Promise<boolean> {
  const dateKey = getTodayDateKey();
  const docId = `${params.userId}_${dateKey}`;
  try {
    const ref = doc(db, 'attendance_logs', docId);
    const snap = await getDoc(ref);
    if (snap.exists()) return false;
    await setDoc(ref, {
      userId: params.userId,
      dateKey,
      classId: params.classId,
      minutesLogged: Math.max(0, Math.min(1440, Math.round(params.minutesLogged || 15))),
      checkInNote: (params.checkInNote || 'Daily study check-in').slice(0, 300),
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

export async function fetchAttendanceLogs(userId: string): Promise<AttendanceLog[]> {
  const path = 'attendance_logs';
  try {
    const snap = await getDocs(query(collection(db, path), where('userId', '==', userId), limit(90)));
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          userId: x.userId,
          dateKey: x.dateKey,
          classId: x.classId,
          minutesLogged: x.minutesLogged ?? 0,
          checkInNote: x.checkInNote || '',
          createdAt: toIso(x.createdAt),
        } as AttendanceLog;
      })
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch {
    return [];
  }
}

export async function logSecurityEvent(params: {
  userId?: string;
  eventType: string;
  severity: 'low' | 'medium' | 'high';
  details: string;
}) {
  try {
    await addDoc(collection(db, 'security_logs'), {
      userId: (params.userId || '').slice(0, 128),
      eventType: params.eventType.slice(0, 80),
      severity: params.severity,
      details: params.details.slice(0, 1000),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking audit log
  }
}

export async function fetchSecurityLogs(): Promise<SecurityLog[]> {
  const path = 'security_logs';
  try {
    const snap = await getDocs(
      query(collection(db, path), orderBy('createdAt', 'desc'), limit(150))
    );
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        userId: x.userId || '',
        eventType: x.eventType,
        severity: x.severity,
        details: x.details,
        createdAt: toIso(x.createdAt),
      } as SecurityLog;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// -----------------------------------------------------------------------------
// SSC English Blueprint & Interactive Practice Tasks (Class 10 Dedicated Studio)
// -----------------------------------------------------------------------------

export async function fetchEnglishBlueprint(
  classId: AcademicClassId = 'class-10'
): Promise<EnglishExamBlueprint> {
  const isHsc = classId === 'hsc-2nd';
  const fallback = isHsc ? DEFAULT_HSC2_ENGLISH_BLUEPRINT : DEFAULT_SSC_ENGLISH_BLUEPRINT;
  const id = isHsc ? 'hsc-english-hsc-2nd' : `ssc-english-${classId}`;
  try {
    const snap = await getDoc(doc(db, 'english_blueprints', id));
    if (snap.exists()) {
      const x = snap.data();
      return {
        id: snap.id,
        classId: (x.classId as AcademicClassId) || classId,
        titleBn: x.titleBn || fallback.titleBn,
        titleEn: x.titleEn || fallback.titleEn,
        paper1TotalMarks: x.paper1TotalMarks ?? 100,
        paper2TotalMarks: x.paper2TotalMarks ?? 100,
        sections: Array.isArray(x.sections)
          ? (x.sections as EnglishBlueprintSection[])
          : fallback.sections,
        updatedBy: x.updatedBy || 'admin',
        updatedAt: toIso(x.updatedAt) || fallback.updatedAt,
      };
    }
  } catch {
    // Fallback cleanly to official NCTB default blueprint
  }
  return fallback;
}

export async function saveEnglishBlueprint(
  data: Omit<EnglishExamBlueprint, 'updatedAt' | 'updatedBy'>,
  actor: { uid: string; email: string }
) {
  const id =
    data.id || (data.classId === 'hsc-2nd' ? 'hsc-english-hsc-2nd' : `ssc-english-${data.classId}`);
  const path = `english_blueprints/${id}`;
  try {
    await setDoc(
      doc(db, 'english_blueprints', id),
      stripUndefinedFields({
        id,
        classId: data.classId,
        titleBn: data.titleBn.slice(0, 180),
        titleEn: data.titleEn.slice(0, 180),
        paper1TotalMarks: data.paper1TotalMarks,
        paper2TotalMarks: data.paper2TotalMarks,
        sections: data.sections,
        updatedBy: actor.uid,
        updatedAt: serverTimestamp(),
      }),
      { merge: true }
    );
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'UPDATE_ENGLISH_BLUEPRINT',
      targetCollection: 'english_blueprints',
      targetId: id,
      summary: `Updated SSC English Blueprint (${data.classId})`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchEnglishTasks(
  filters?: { classId?: string; paper?: EnglishPaperType; sectionType?: EnglishSectionType },
  includeDrafts = false
): Promise<EnglishTaskItem[]> {
  const path = 'english_tasks';
  const matchPack = (t: EnglishTaskItem) => {
    if (!includeDrafts && !t.isPublished) return false;
    if (filters?.classId && t.classId !== filters.classId) return false;
    if (filters?.paper && t.paper !== filters.paper) return false;
    if (filters?.sectionType && t.sectionType !== filters.sectionType) return false;
    return true;
  };
  try {
    const constraints = [];
    if (!includeDrafts) constraints.push(where('isPublished', '==', true));
    if (filters?.classId) constraints.push(where('classId', '==', filters.classId));
    if (filters?.paper) constraints.push(where('paper', '==', filters.paper));
    if (filters?.sectionType) constraints.push(where('sectionType', '==', filters.sectionType));
    constraints.push(limit(300));
    const snap = await getDocs(query(collection(db, path), ...constraints));
    const items = snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        classId: (x.classId as AcademicClassId) || 'class-10',
        paper: x.paper as EnglishPaperType,
        sectionType: x.sectionType as EnglishSectionType,
        title: x.title,
        passageText: x.passageText || undefined,
        prompt: x.prompt,
        marks: x.marks ?? 5,
        difficulty: x.difficulty || 'medium',
        subQuestions: Array.isArray(x.subQuestions) ? x.subQuestions : undefined,
        modelAnswer: x.modelAnswer,
        explanation: x.explanation || '',
        grammarRule: x.grammarRule || undefined,
        writingTips: x.writingTips || undefined,
        source: x.source || 'RH Learn SSC English Bank',
        isPublished: Boolean(x.isPublished),
        createdAt: toIso(x.createdAt),
        updatedAt: toIso(x.updatedAt),
      } as EnglishTaskItem;
    });
    const allEngTasks = [...CLASS10_ENGLISH_TASKS_PACK, ...HSC2_ENGLISH_TASKS_PACK];
    if (!includeDrafts) {
      const seen = new Set(items.map((t) => t.id));
      for (const t of allEngTasks) {
        if (matchPack(t) && !seen.has(t.id)) {
          items.push(t);
          seen.add(t.id);
        }
      }
    }
    return items;
  } catch (error) {
    if (!includeDrafts) {
      return [...CLASS10_ENGLISH_TASKS_PACK, ...HSC2_ENGLISH_TASKS_PACK].filter(matchPack);
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertEnglishTask(
  data: Omit<EnglishTaskItem, 'createdAt' | 'updatedAt'>,
  isNew: boolean,
  actor: { uid: string; email: string }
) {
  const id = data.id || makeSlugId('eng', data.sectionType);
  const path = `english_tasks/${id}`;
  const payload = stripUndefinedFields({
    id,
    classId: data.classId,
    paper: data.paper,
    sectionType: data.sectionType,
    title: data.title.slice(0, 200),
    passageText: data.passageText ? data.passageText.slice(0, 6000) : undefined,
    prompt: data.prompt.slice(0, 3000),
    marks: data.marks ?? 5,
    difficulty: data.difficulty,
    subQuestions: data.subQuestions,
    modelAnswer: data.modelAnswer.slice(0, 6000),
    explanation: data.explanation.slice(0, 2500),
    grammarRule: data.grammarRule ? data.grammarRule.slice(0, 1200) : undefined,
    writingTips: data.writingTips ? data.writingTips.slice(0, 1200) : undefined,
    source: data.source.slice(0, 180),
    isPublished: data.isPublished,
  });
  try {
    if (isNew) {
      await setDoc(doc(db, 'english_tasks', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'english_tasks', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: isNew ? 'CREATE_ENGLISH_TASK' : 'UPDATE_ENGLISH_TASK',
      targetCollection: 'english_tasks',
      targetId: id,
      summary: `${isNew ? 'Created' : 'Updated'} SSC English task (${data.sectionType})`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteEnglishTask(id: string, actor: { uid: string; email: string }) {
  const path = `english_tasks/${id}`;
  try {
    await deleteDoc(doc(db, 'english_tasks', id));
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'DELETE_ENGLISH_TASK',
      targetCollection: 'english_tasks',
      targetId: id,
      summary: `Deleted SSC English task ${id}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// -----------------------------------------------------------------------------
// Developer Profile & AI Assistant Config (app_settings/developer_profile & ai_config)
// -----------------------------------------------------------------------------

export async function fetchDeveloperProfile(): Promise<DeveloperProfileConfig> {
  try {
    const snap = await getDoc(doc(db, 'app_settings', 'developer_profile'));
    if (snap.exists()) {
      const x = snap.data();
      return {
        developerName: x.developerName || DEFAULT_DEVELOPER_PROFILE.developerName,
        roleTitleBn: x.roleTitleBn || DEFAULT_DEVELOPER_PROFILE.roleTitleBn,
        roleTitleEn: x.roleTitleEn || DEFAULT_DEVELOPER_PROFILE.roleTitleEn,
        platformName: x.platformName || DEFAULT_DEVELOPER_PROFILE.platformName,
        tagline: x.tagline || DEFAULT_DEVELOPER_PROFILE.tagline,
        shortBioBn: x.shortBioBn || DEFAULT_DEVELOPER_PROFILE.shortBioBn,
        shortBioEn: x.shortBioEn || DEFAULT_DEVELOPER_PROFILE.shortBioEn,
        missionBn: x.missionBn || DEFAULT_DEVELOPER_PROFILE.missionBn,
        missionEn: x.missionEn || DEFAULT_DEVELOPER_PROFILE.missionEn,
        visionBn: x.visionBn || DEFAULT_DEVELOPER_PROFILE.visionBn,
        visionEn: x.visionEn || DEFAULT_DEVELOPER_PROFILE.visionEn,
        publicContactNoteBn: x.publicContactNoteBn || DEFAULT_DEVELOPER_PROFILE.publicContactNoteBn,
        publicContactNoteEn: x.publicContactNoteEn || DEFAULT_DEVELOPER_PROFILE.publicContactNoteEn,
        updatedBy: x.updatedBy || '',
        updatedAt: toIso(x.updatedAt),
      };
    }
  } catch {
    // Public read fallback to verified constants
  }
  return DEFAULT_DEVELOPER_PROFILE;
}

export async function saveDeveloperProfile(
  data: Omit<DeveloperProfileConfig, 'updatedBy' | 'updatedAt'>,
  actor: { uid: string; email: string }
) {
  const path = 'app_settings/developer_profile';
  try {
    await setDoc(doc(db, 'app_settings', 'developer_profile'), {
      developerName: data.developerName.slice(0, 120),
      roleTitleBn: data.roleTitleBn.slice(0, 160),
      roleTitleEn: data.roleTitleEn.slice(0, 160),
      platformName: data.platformName.slice(0, 80),
      tagline: data.tagline.slice(0, 160),
      shortBioBn: data.shortBioBn.slice(0, 1200),
      shortBioEn: data.shortBioEn.slice(0, 1200),
      missionBn: data.missionBn.slice(0, 1200),
      missionEn: data.missionEn.slice(0, 1200),
      visionBn: data.visionBn.slice(0, 1200),
      visionEn: data.visionEn.slice(0, 1200),
      publicContactNoteBn: data.publicContactNoteBn.slice(0, 500),
      publicContactNoteEn: data.publicContactNoteEn.slice(0, 500),
      updatedBy: actor.uid,
      updatedAt: serverTimestamp(),
    });
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'UPDATE_DEVELOPER_PROFILE',
      targetCollection: 'app_settings',
      targetId: 'developer_profile',
      summary: `Updated Developer Profile (${data.developerName})`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAiAssistantConfig(): Promise<AiAssistantConfig> {
  try {
    const snap = await getDoc(doc(db, 'app_settings', 'ai_config'));
    if (snap.exists()) {
      const x = snap.data();
      return {
        enabled: x.enabled ?? true,
        assistantTitleBn: x.assistantTitleBn || DEFAULT_AI_ASSISTANT_CONFIG.assistantTitleBn,
        assistantTitleEn: x.assistantTitleEn || DEFAULT_AI_ASSISTANT_CONFIG.assistantTitleEn,
        allowDeveloperBioResponses: x.allowDeveloperBioResponses ?? true,
        strictPrivacyMode: x.strictPrivacyMode ?? true,
        customSystemNotes: x.customSystemNotes || '',
        updatedBy: x.updatedBy || '',
        updatedAt: toIso(x.updatedAt),
      };
    }
  } catch {
    // Public read fallback
  }
  return DEFAULT_AI_ASSISTANT_CONFIG;
}

export async function saveAiAssistantConfig(
  data: Omit<AiAssistantConfig, 'updatedBy' | 'updatedAt'>,
  actor: { uid: string; email: string }
) {
  const path = 'app_settings/ai_config';
  try {
    await setDoc(doc(db, 'app_settings', 'ai_config'), {
      enabled: Boolean(data.enabled),
      assistantTitleBn: data.assistantTitleBn.slice(0, 120),
      assistantTitleEn: data.assistantTitleEn.slice(0, 120),
      allowDeveloperBioResponses: Boolean(data.allowDeveloperBioResponses),
      strictPrivacyMode: Boolean(data.strictPrivacyMode),
      customSystemNotes: data.customSystemNotes.slice(0, 1200),
      updatedBy: actor.uid,
      updatedAt: serverTimestamp(),
    });
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'UPDATE_AI_CONFIG',
      targetCollection: 'app_settings',
      targetId: 'ai_config',
      summary: 'Updated AI Assistant configuration',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// -----------------------------------------------------------------------------
// Verifiable Digital Certificates (certificates/{certificateId})
// -----------------------------------------------------------------------------

function hydrateCertificateDoc(d: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData | undefined }): CertificateRecord {
  const x = d.data() || {};
  return {
    id: d.id,
    certificateId: x.certificateId || d.id,
    userId: x.userId || '',
    studentName: x.studentName || '',
    classId: (x.classId as AcademicClassId) || 'class-10',
    className: x.className || 'Class 10',
    courseId: x.courseId || '',
    courseNameBn: x.courseNameBn || '',
    courseNameEn: x.courseNameEn || '',
    completionDate: x.completionDate || '',
    completionPercent: typeof x.completionPercent === 'number' ? x.completionPercent : 100,
    issuedBy: x.issuedBy || 'RH Learn',
    founderDeveloper: x.founderDeveloper || DEFAULT_DEVELOPER_PROFILE.developerName,
    status: x.status === 'revoked' ? 'revoked' : 'active',
    revokedReason: x.revokedReason || undefined,
    createdAt: toIso(x.createdAt),
    updatedAt: toIso(x.updatedAt),
  };
}

export function buildDeterministicCertificateId(userId: string, courseId: string): string {
  const raw = `${userId}_${courseId}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + ((h2 << 5) - h2);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const partA = (h1 >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  const partB = (h2 >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  return `RH-CERT-${partA}${partB}`;
}

export async function fetchMyCertificates(userId: string): Promise<CertificateRecord[]> {
  const path = 'certificates';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', userId),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map(hydrateCertificateDoc)
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchCertificateById(certificateId: string): Promise<CertificateRecord | null> {
  const cleanId = certificateId.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!cleanId) return null;
  const path = `certificates/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'certificates', cleanId));
    if (!snap.exists()) return null;
    return hydrateCertificateDoc({ id: snap.id, data: () => snap.data() });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function issueCertificateRecord(
  input: {
    studentName: string;
    classId: AcademicClassId;
    className: string;
    courseId: string;
    courseNameBn: string;
    courseNameEn: string;
    completionPercent: number;
    completionDate?: string;
  },
  userId: string
): Promise<CertificateRecord> {
  if (Math.round(input.completionPercent) < 100) {
    throw new Error('অসম্পূর্ণ কোর্স বা লেসনের জন্য সার্টিফিকেট ইস্যু করা যাবে না। (Course must be 100% completed)');
  }
  const certId = buildDeterministicCertificateId(userId, input.courseId);
  const path = `certificates/${certId}`;
  try {
    const existing = await getDoc(doc(db, 'certificates', certId));
    if (existing.exists()) {
      return hydrateCertificateDoc({ id: existing.id, data: () => existing.data() });
    }
    const completionDate = input.completionDate || new Date().toISOString().slice(0, 10);
    await setDoc(doc(db, 'certificates', certId), {
      certificateId: certId,
      userId,
      studentName: input.studentName.trim().slice(0, 120),
      classId: input.classId,
      className: input.className.slice(0, 60),
      courseId: input.courseId.slice(0, 80),
      courseNameBn: input.courseNameBn.slice(0, 180),
      courseNameEn: input.courseNameEn.slice(0, 180),
      completionDate: completionDate.slice(0, 40),
      completionPercent: 100,
      issuedBy: 'RH Learn',
      founderDeveloper: DEFAULT_DEVELOPER_PROFILE.developerName,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const created = await getDoc(doc(db, 'certificates', certId));
    return hydrateCertificateDoc({ id: created.id, data: () => created.data() });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllCertificatesAdmin(): Promise<CertificateRecord[]> {
  const path = 'certificates';
  try {
    const snap = await getDocs(
      query(collection(db, path), orderBy('createdAt', 'desc'), limit(200))
    );
    return snap.docs.map(hydrateCertificateDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateCertificateStatusAdmin(
  certificateId: string,
  status: 'active' | 'revoked',
  revokedReason: string,
  actor: { uid: string; email: string }
) {
  const path = `certificates/${certificateId}`;
  try {
    await updateDoc(doc(db, 'certificates', certificateId), {
      status,
      revokedReason: status === 'revoked' ? revokedReason.trim().slice(0, 300) : '',
      updatedAt: serverTimestamp(),
    });
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: status === 'revoked' ? 'REVOKE_CERTIFICATE' : 'REINSTATE_CERTIFICATE',
      targetCollection: 'certificates',
      targetId: certificateId,
      summary: `${status === 'revoked' ? 'Revoked' : 'Reinstated'} certificate ${certificateId}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminIssueCertificateRecord(
  input: {
    userId: string;
    studentName: string;
    classId: AcademicClassId;
    className: string;
    courseId: string;
    courseNameBn: string;
    courseNameEn: string;
    completionPercent: number;
    completionDate?: string;
  },
  actor: { uid: string; email: string }
): Promise<CertificateRecord> {
  const certId = buildDeterministicCertificateId(input.userId, input.courseId);
  const path = `certificates/${certId}`;
  try {
    const completionDate = (input.completionDate || new Date().toISOString().slice(0, 10)).slice(0, 40);
    const clampedPercent = Math.max(0, Math.min(100, Math.round(input.completionPercent)));
    const certRef = doc(db, 'certificates', certId);
    const existing = await getDoc(certRef);

    if (existing.exists()) {
      await updateDoc(certRef, {
        status: 'active',
        revokedReason: '',
        studentName: input.studentName.trim().slice(0, 120),
        courseNameBn: input.courseNameBn.trim().slice(0, 180),
        courseNameEn: input.courseNameEn.trim().slice(0, 180),
        completionDate,
        completionPercent: clampedPercent,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(certRef, {
        certificateId: certId,
        userId: input.userId.trim(),
        studentName: input.studentName.trim().slice(0, 120),
        classId: input.classId,
        className: input.className.slice(0, 60),
        courseId: input.courseId.trim().slice(0, 80),
        courseNameBn: input.courseNameBn.trim().slice(0, 180),
        courseNameEn: input.courseNameEn.trim().slice(0, 180),
        completionDate,
        completionPercent: clampedPercent,
        issuedBy: 'RH Learn',
        founderDeveloper: DEFAULT_DEVELOPER_PROFILE.developerName,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'ISSUE_CERTIFICATE',
      targetCollection: 'certificates',
      targetId: certId,
      summary: `Issued certificate ${certId} to ${input.studentName}`,
    });
    const created = await getDoc(certRef);
    return hydrateCertificateDoc({ id: created.id, data: () => created.data() });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// =============================================================================
// Class Change Requests (Student One-Time Lock + Admin Approval)
// =============================================================================

function hydrateClassChangeRequestDoc(docSnap: { id: string; data: () => DocumentData | undefined }): ClassChangeRequest {
  const d = docSnap.data() || {};
  return {
    id: docSnap.id,
    userId: String(d.userId || ''),
    studentName: String(d.studentName || ''),
    studentEmail: String(d.studentEmail || ''),
    currentClassId: (d.currentClassId || 'class-10') as AcademicClassId,
    currentGroupId: (d.currentGroupId || 'science') as HscGroupId,
    requestedClassId: (d.requestedClassId || 'class-10') as AcademicClassId,
    requestedGroupId: (d.requestedGroupId || 'science') as HscGroupId,
    reason: String(d.reason || ''),
    status: (d.status === 'approved' || d.status === 'rejected' ? d.status : 'pending'),
    adminNote: String(d.adminNote || ''),
    reviewedBy: String(d.reviewedBy || ''),
    createdAt: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : '',
    updatedAt: d.updatedAt?.toDate ? d.updatedAt.toDate().toISOString() : '',
  };
}

export async function submitClassChangeRequest(input: {
  userId: string;
  studentName: string;
  studentEmail?: string;
  currentClassId: AcademicClassId;
  currentGroupId: HscGroupId;
  requestedClassId: AcademicClassId;
  requestedGroupId: HscGroupId;
  reason: string;
}): Promise<ClassChangeRequest> {
  const path = 'class_change_requests';
  try {
    const cleanReason = input.reason.trim().slice(0, 500);
    if (cleanReason.length < 3) {
      throw new Error('কারণটি কমপক্ষে ৩ অক্ষরের লিখুন।');
    }
    const payload = {
      userId: input.userId.trim(),
      studentName: (input.studentName || 'Student').trim().slice(0, 120),
      studentEmail: (input.studentEmail || '').trim().slice(0, 180),
      currentClassId: input.currentClassId,
      currentGroupId: input.currentGroupId,
      requestedClassId: input.requestedClassId,
      requestedGroupId: input.requestedGroupId,
      reason: cleanReason,
      status: 'pending' as const,
      adminNote: '',
      reviewedBy: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, path), payload);
    return {
      id: ref.id,
      userId: payload.userId,
      studentName: payload.studentName,
      studentEmail: payload.studentEmail,
      currentClassId: payload.currentClassId,
      currentGroupId: payload.currentGroupId,
      requestedClassId: payload.requestedClassId,
      requestedGroupId: payload.requestedGroupId,
      reason: payload.reason,
      status: 'pending',
      adminNote: '',
      reviewedBy: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('অক্ষরের')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyClassChangeRequests(userId: string): Promise<ClassChangeRequest[]> {
  const path = 'class_change_requests';
  try {
    const q = query(collection(db, path), where('userId', '==', userId), limit(20));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => hydrateClassChangeRequestDoc({ id: d.id, data: () => d.data() }))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllClassChangeRequests(): Promise<ClassChangeRequest[]> {
  const path = 'class_change_requests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => hydrateClassChangeRequestDoc({ id: d.id, data: () => d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

const CLASS_ID_TO_YEAR_MAP: Record<AcademicClassId, AcademicYear> = {
  'class-6': 'Class 6',
  'class-7': 'Class 7',
  'class-8': 'Class 8',
  'class-9': 'Class 9',
  'class-10': 'Class 10',
  'hsc-1st': 'HSC 1st Year',
  'hsc-2nd': 'HSC 2nd Year',
};

export async function reviewClassChangeRequest(params: {
  request: ClassChangeRequest;
  decision: 'approved' | 'rejected';
  adminNote?: string;
  actor: { uid: string; email: string };
}): Promise<void> {
  const { request, decision, actor } = params;
  const cleanNote = (params.adminNote || '').trim().slice(0, 300);
  const reqPath = `class_change_requests/${request.id}`;
  try {
    const batch = writeBatch(db);
    const reqRef = doc(db, 'class_change_requests', request.id);
    batch.update(reqRef, {
      status: decision,
      adminNote: cleanNote,
      reviewedBy: actor.uid,
      updatedAt: serverTimestamp(),
    });
    if (decision === 'approved') {
      const userRef = doc(db, 'users', request.userId);
      const nextYear = CLASS_ID_TO_YEAR_MAP[request.requestedClassId] || 'Class 10';
      const nextGroup: HscGroupId =
        request.requestedClassId === 'class-6' ||
        request.requestedClassId === 'class-7' ||
        request.requestedClassId === 'class-8'
          ? 'general'
          : request.requestedGroupId === 'general'
          ? 'science'
          : request.requestedGroupId;
      batch.update(userRef, {
        classId: request.requestedClassId,
        academicYear: nextYear,
        groupId: nextGroup,
        classLocked: true,
        selectedSubjectIds: [],
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    await logAdminAudit({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: decision === 'approved' ? 'APPROVE_CLASS_CHANGE' : 'REJECT_CLASS_CHANGE',
      targetCollection: 'class_change_requests',
      targetId: request.id,
      summary: `${decision === 'approved' ? 'Approved' : 'Rejected'} class change for ${request.studentName} (${request.currentClassId} → ${request.requestedClassId})`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, reqPath);
  }
}

