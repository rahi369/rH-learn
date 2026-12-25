export type LanguageCode = 'bn' | 'en';
export type ThemeMode = 'light' | 'dark';

export type AcademicLevelId = 'higher-secondary' | 'secondary' | 'junior-secondary';
export type AcademicClassId =
  | 'class-6'
  | 'class-7'
  | 'class-8'
  | 'class-9'
  | 'class-10'
  | 'hsc-1st'
  | 'hsc-2nd';

export type HscGroupId = 'general' | 'science' | 'humanities' | 'business-studies';
export type AcademicYear =
  | 'Class 6'
  | 'Class 7'
  | 'Class 8'
  | 'Class 9'
  | 'Class 10'
  | 'HSC 1st Year'
  | 'HSC 2nd Year';

export type EducationBoard =
  | 'Dhaka'
  | 'Rajshahi'
  | 'Cumilla'
  | 'Jashore'
  | 'Chattogram'
  | 'Barishal'
  | 'Sylhet'
  | 'Dinajpur'
  | 'Mymensingh'
  | 'Madrasah'
  | 'Technical';

export type AdminRoleType =
  | 'super_admin'
  | 'admin'
  | 'content_manager'
  | 'question_manager'
  | 'teacher'
  | 'moderator'
  | 'support_manager'
  | 'analyst'
  | 'exam_manager'
  | 'viewer';

export type AccountRole = 'student' | 'teacher' | 'parent';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  photoURL?: string;
  collegeName?: string;
  educationBoard?: EducationBoard;
  classId?: AcademicClassId;
  academicYear?: AcademicYear;
  sessionYear?: string;
  groupId?: HscGroupId;
  classLocked?: boolean;
  selectedSubjectIds: string[];
  dailyTargetMinutes?: number;
  lowDataMode?: boolean;
  accountRole?: AccountRole;
  referralCode?: string;
  referredBy?: string;
  parentLinkCode?: string;
  linkedStudentUid?: string;
  status: 'active' | 'disabled';
  createdAt: string;
  updatedAt: string;
}

export interface ClassChangeRequest {
  id: string;
  userId: string;
  studentName: string;
  studentEmail: string;
  currentClassId: AcademicClassId;
  currentGroupId: HscGroupId;
  requestedClassId: AcademicClassId;
  requestedGroupId: HscGroupId;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
  reviewedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AcademicClass {
  id: string;
  levelId: AcademicLevelId;
  nameBn: string;
  nameEn: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AcademicGroup {
  id: HscGroupId;
  classIds: string[];
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  descriptionEn: string;
}

export interface Subject {
  id: string;
  classId: string;
  groupIds: HscGroupId[];
  code: string;
  nameBn: string;
  nameEn: string;
  isCompulsory: boolean;
  isOptional: boolean;
  paper?: '1st Paper' | '2nd Paper' | 'Single';
  chapterCount: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Book {
  id: string;
  classId: string;
  subjectId: string;
  groupIds: HscGroupId[];
  paper?: '1st Paper' | '2nd Paper' | 'Single';
  code: string;
  titleBn: string;
  titleEn: string;
  publisher?: string;
  order: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Chapter {
  id: string;
  subjectId: string;
  bookId?: string;
  order: number;
  titleBn: string;
  titleEn: string;
  summaryBn?: string;
  summaryEn?: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Topic {
  id: string;
  subjectId: string;
  chapterId: string;
  bookId?: string;
  unitLabel?: string;
  order: number;
  titleBn: string;
  titleEn: string;
  isPublished?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type VerificationStatus = 'verified' | 'pending' | 'draft';
export type QuestionTypeTag =
  | 'conceptual'
  | 'application'
  | 'analytical'
  | 'board_standard'
  | 'exam_oriented';
export type QuestionSourceBucket = 'board' | 'textbook' | 'practice' | 'college';

export interface McqQuestion {
  id: string;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  wrongOptionReasons?: [string, string, string, string];
  formulaHint?: string;
  questionTypeTag?: QuestionTypeTag;
  sourceCategory?: QuestionSourceBucket;
  subjectId: string;
  chapterId: string;
  bookId?: string;
  topicId?: string;
  classId?: string;
  difficulty: DifficultyLevel;
  source: string;
  verificationStatus: VerificationStatus;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CqQuestion {
  id: string;
  stem: string;
  partKa: string;
  partKha: string;
  partGa: string;
  partGha: string;
  modelAnswerKa: string;
  modelAnswerKha: string;
  modelAnswerGa: string;
  modelAnswerGha: string;
  markingGuideline: string;
  marksBreakdown?: [number, number, number, number];
  writingGuidelines?: string;
  rubricCriteria?: string[];
  subjectId: string;
  chapterId: string;
  bookId?: string;
  classId?: string;
  source: string;
  sourceCategory?: QuestionSourceBucket;
  verificationStatus: VerificationStatus;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ExamCategory =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'subject'
  | 'chapter'
  | 'full_syllabus'
  | 'board_prep'
  | 'unit_test'
  | 'half_yearly'
  | 'pre_test'
  | 'test_exam'
  | 'ssc_model'
  | 'revision';

export interface Exam {
  id: string;
  title: string;
  instructions: string;
  subjectId: string;
  classId?: string;
  groupId: HscGroupId;
  examCategory?: ExamCategory;
  questionIds: string[];
  durationMinutes: number;
  totalMarks: number;
  negativeMarkingPerWrong: number;
  availableFrom: string;
  availableUntil: string;
  resultReleaseAt: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  userId: string;
  answers: Record<string, number>;
  markedForReview: string[];
  startedAt: string;
  submittedAt?: string;
  status: 'in_progress' | 'submitted';
  score?: number;
  correctCount?: number;
  wrongCount?: number;
  unansweredCount?: number;
}

export interface PracticeSession {
  id: string;
  userId: string;
  subjectId: string;
  chapterId?: string;
  classId?: string;
  mode: 'random' | 'sequential' | 'wrong_review';
  totalQuestions: number;
  correctCount: number;
  wrongQuestionIds: string[];
  completedAt: string;
}

export interface LeaderboardProfile {
  uid: string;
  displayName: string;
  collegeName?: string;
  classId?: AcademicClassId;
  academicYear?: AcademicYear;
  groupId?: HscGroupId;
  xp: number;
  weeklyXp: number;
  monthlyXp?: number;
  weekKey: string;
  streakDays: number;
  bestStreakDays?: number;
  activeDates?: string[];
  lastPracticeDate: string;
  totalSolved: number;
  totalCorrect: number;
  createdAt: string;
  updatedAt: string;
}

export interface CustomExamRecord {
  id: string;
  userId: string;
  title: string;
  subjectId: string;
  classId?: string;
  sourceMode: 'bank' | 'ai' | 'rapid' | 'wrong_review' | 'battle';
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  negativeMarkingPerWrong: number;
  score: number;
  durationSeconds: number;
  xpEarned: number;
  completedAt: string;
}

export interface Bookmark {
  id: string;
  userId: string;
  questionId: string;
  questionType: 'mcq' | 'cq' | 'board';
  subjectId: string;
  chapterId?: string;
  createdAt: string;
}

export interface BoardQuestion {
  id: string;
  board: EducationBoard;
  year: number;
  classId?: string;
  groupId: HscGroupId;
  subjectId: string;
  chapterId?: string;
  topicId?: string;
  unitLabel?: string;
  questionType: 'mcq' | 'cq';
  content: string;
  source: string;
  sourceCategory?: QuestionSourceBucket;
  verificationStatus: VerificationStatus;
  isPublished?: boolean;
  createdAt: string;
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  category: 'academic' | 'exam' | 'announcement';
  isPublished: boolean;
  publishedAt: string;
  createdBy: string;
}

export type NotificationType =
  | 'new_notice'
  | 'new_exam'
  | 'exam_result'
  | 'study_reminder'
  | 'announcement'
  | 'streak_milestone'
  | 'streak_missed'
  | 'daily_challenge';

export interface UserNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  linkTo?: string;
  createdAt: string;
}

export interface AdminRoleRecord {
  uid: string;
  email: string;
  role: AdminRoleType;
  assignedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
  createdAt: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  imagePreview?: string;
  createdAt: string;
}

export interface FlashcardItem {
  id: string;
  subjectId: string;
  classId?: string;
  subjectLabelBn: string;
  subjectLabelEn: string;
  topicBn: string;
  topicEn: string;
  front: string;
  back: string;
  tipBn?: string;
  tipEn?: string;
}

export interface BattlePlayerState {
  playerId: string;
  displayName: string;
  collegeName?: string;
  score: number;
  correctCount: number;
  streak: number;
  answeredCurrent: boolean;
  connected: boolean;
  isHost: boolean;
}

export interface BattleRoomSummary {
  roomCode: string;
  title: string;
  mode: 'duel' | 'royale';
  subjectId: string;
  subjectLabel: string;
  chapterId?: string;
  chapterLabel?: string;
  difficulty?: 'all' | 'easy' | 'medium' | 'hard';
  classId?: string;
  groupId?: string;
  questionCount: number;
  secondsPerQuestion: number;
  maxPlayers: number;
  playerCount: number;
  status: 'waiting' | 'countdown' | 'question' | 'reveal' | 'finished';
  hostName: string;
}

export interface BattlePublicQuestion {
  id: string;
  questionText: string;
  options: [string, string, string, string];
  subjectId: string;
}

export interface BattleRoomState {
  roomCode: string;
  title: string;
  mode: 'duel' | 'royale';
  subjectId: string;
  subjectLabel: string;
  chapterId?: string;
  chapterLabel?: string;
  difficulty?: 'all' | 'easy' | 'medium' | 'hard';
  isPublic?: boolean;
  classId?: string;
  groupId?: string;
  questionCount: number;
  secondsPerQuestion: number;
  maxPlayers: number;
  status: 'waiting' | 'countdown' | 'question' | 'reveal' | 'finished';
  hostPlayerId: string;
  players: BattlePlayerState[];
  currentIndex: number;
  question: BattlePublicQuestion | null;
  deadlineMs: number | null;
  revealCorrectIndex: number | null;
  revealExplanation: string | null;
  answersDistribution: [number, number, number, number] | null;
  lastError?: string | null;
}

export interface Lesson {
  id: string;
  subjectId: string;
  chapterId: string;
  topicId?: string;
  order: number;
  titleBn: string;
  titleEn: string;
  contentMarkdown: string;
  keyPoints: string[];
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VideoLesson {
  id: string;
  subjectId: string;
  chapterId: string;
  topicId?: string;
  order: number;
  titleBn: string;
  titleEn: string;
  videoUrl: string;
  durationLabel: string;
  instructorName: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export type LibraryResourceType =
  | 'note'
  | 'revision_sheet'
  | 'syllabus'
  | 'formula_sheet'
  | 'pdf_link';

export interface LibraryResource {
  id: string;
  subjectId: string;
  chapterId?: string;
  classId?: string;
  resourceType: LibraryResourceType;
  titleBn: string;
  titleEn: string;
  summary: string;
  contentOrUrl: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DoubtPost {
  id: string;
  userId: string;
  authorName: string;
  subjectId: string;
  chapterId?: string;
  title: string;
  description: string;
  imageUrl?: string;
  visibility: 'public' | 'private';
  status: 'open' | 'solved';
  helpfulCount: number;
  replyCount: number;
  isHidden: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DoubtReply {
  id: string;
  doubtId: string;
  doubtVisibility: 'public' | 'private';
  userId: string;
  authorName: string;
  authorRole: 'student' | 'mentor' | 'admin' | 'teacher';
  body: string;
  helpfulCount: number;
  isAccepted: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CommunityGroupTag = 'general' | 'science' | 'humanities' | 'business-studies';

export interface CommunityPost {
  id: string;
  userId: string;
  authorName: string;
  groupTag: CommunityGroupTag;
  subjectId?: string;
  title: string;
  body: string;
  likesCount: number;
  commentCount: number;
  isHidden: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityComment {
  id: string;
  postId: string;
  userId: string;
  authorName: string;
  body: string;
  isHidden: boolean;
  createdAt: string;
}

export type ReportTargetType = 'mcq' | 'cq' | 'board' | 'doubt' | 'community_post';

export interface ContentReport {
  id: string;
  reporterUid: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: string;
  details: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
  updatedAt: string;
}

export interface DailyTaskLog {
  id: string;
  userId: string;
  dateKey: string;
  mcqTarget: number;
  mcqDone: number;
  lessonTarget: number;
  lessonDone: number;
  revisionDone: boolean;
  examDone: boolean;
  completedVideoIds: string[];
  completedLessonIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  id: string;
  featuredBannerBn: string;
  featuredBannerEn: string;
  allowCommunityPosting: boolean;
  allowPublicDoubts: boolean;
  maintenanceNotice: string;
  updatedBy: string;
  updatedAt: string;
}

export interface TeacherAssignment {
  id: string;
  teacherUid: string;
  teacherName: string;
  classId: AcademicClassId;
  groupId: HscGroupId;
  subjectId: string;
  title: string;
  instructions: string;
  dueDate: string;
  maxScore: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  userId: string;
  studentName: string;
  answerText: string;
  status: 'submitted' | 'graded';
  score?: number;
  teacherFeedback?: string;
  gradedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudyPlanItem {
  id: string;
  userId: string;
  classId: string;
  planType: 'weekly' | 'monthly' | 'routine';
  title: string;
  subjectId: string;
  scheduleDay: string;
  timeSlot: string;
  targetDate: string;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PersonalNoteItem {
  id: string;
  userId: string;
  classId: string;
  subjectId: string;
  noteType: 'note' | 'mistake';
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudyGroupRoom {
  id: string;
  creatorUid: string;
  creatorName: string;
  classId: string;
  groupId: HscGroupId;
  name: string;
  description: string;
  memberIds: string[];
  pollQuestion?: string;
  pollOptions?: string[];
  pollVotes?: Record<string, number>;
  challengeTarget?: string;
  isHidden: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  category: 'technical' | 'content' | 'account' | 'other';
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  staffReply?: string;
  repliedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReferralRecord {
  id: string;
  referrerCode: string;
  referrerUid: string;
  referredUid: string;
  deviceHash: string;
  status: 'verified';
  createdAt: string;
}

export interface ParentLinkRecord {
  linkCode: string;
  studentUid: string;
  studentName: string;
  classId: AcademicClassId;
  groupId: HscGroupId;
  createdAt: string;
  updatedAt: string;
}

export interface ParentSnapshot {
  studentUid: string;
  linkCode: string;
  displayName: string;
  classId: AcademicClassId;
  groupId: HscGroupId;
  academicYear: AcademicYear;
  streakDays: number;
  xp: number;
  totalSolved: number;
  totalCorrect: number;
  attendanceDays: number;
  recentScoresSummary: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceLog {
  id: string;
  userId: string;
  dateKey: string;
  classId: string;
  minutesLogged: number;
  checkInNote: string;
  createdAt: string;
}

export interface UserClassProgress {
  id: string;
  userId: string;
  classId: AcademicClassId;
  groupId: HscGroupId;
  selectedSubjectIds: string[];
  xp: number;
  totalAttempted: number;
  totalCorrect: number;
  createdAt: string;
  updatedAt: string;
}

export interface SecurityLog {
  id: string;
  userId: string;
  eventType: string;
  details: string;
  severity: 'low' | 'medium' | 'high';
  createdAt: string;
}

export type EnglishPaperType = '1st Paper' | '2nd Paper';

export type EnglishSectionType =
  | 'reading_comprehension'
  | 'seen_passage'
  | 'unseen_passage'
  | 'mcq'
  | 'short_questions'
  | 'information_transfer'
  | 'summary'
  | 'matching'
  | 'rearranging'
  | 'completing_sentences'
  | 'right_form_of_verbs'
  | 'changing_sentences'
  | 'narration'
  | 'voice'
  | 'preposition'
  | 'articles'
  | 'paragraph'
  | 'email_application'
  | 'composition';

export interface EnglishBlueprintSection {
  sectionType: EnglishSectionType;
  paper: EnglishPaperType;
  titleBn: string;
  titleEn: string;
  questionCount: number;
  marks: number;
  order: number;
  isEnabled: boolean;
  guidelines?: string;
}

export interface EnglishExamBlueprint {
  id: string;
  classId: AcademicClassId;
  titleBn: string;
  titleEn: string;
  paper1TotalMarks: number;
  paper2TotalMarks: number;
  sections: EnglishBlueprintSection[];
  updatedBy: string;
  updatedAt: string;
}

export interface EnglishTaskSubQuestion {
  id: string;
  prompt: string;
  options?: string[];
  answer: string;
  explanation: string;
}

export interface EnglishTaskItem {
  id: string;
  classId: AcademicClassId;
  paper: EnglishPaperType;
  sectionType: EnglishSectionType;
  title: string;
  passageText?: string;
  prompt: string;
  marks: number;
  difficulty: DifficultyLevel;
  subQuestions?: EnglishTaskSubQuestion[];
  modelAnswer: string;
  explanation: string;
  grammarRule?: string;
  writingTips?: string;
  source: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DeveloperProfileConfig {
  developerName: string;
  roleTitleBn: string;
  roleTitleEn: string;
  platformName: string;
  tagline: string;
  shortBioBn: string;
  shortBioEn: string;
  missionBn: string;
  missionEn: string;
  visionBn: string;
  visionEn: string;
  publicContactNoteBn: string;
  publicContactNoteEn: string;
  updatedBy?: string;
  updatedAt?: string;
}

export interface AiAssistantConfig {
  enabled: boolean;
  assistantTitleBn: string;
  assistantTitleEn: string;
  allowDeveloperBioResponses: boolean;
  strictPrivacyMode: boolean;
  customSystemNotes: string;
  updatedBy?: string;
  updatedAt?: string;
}

export interface CertificateRecord {
  id: string;
  certificateId: string;
  userId: string;
  studentName: string;
  classId: AcademicClassId;
  className: string;
  courseId: string;
  courseNameBn: string;
  courseNameEn: string;
  completionDate: string;
  completionPercent: number;
  issuedBy: string;
  founderDeveloper: string;
  status: 'active' | 'revoked';
  revokedReason?: string;
  createdAt: string;
  updatedAt: string;
}

