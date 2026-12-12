import type { AcademicClassId, FlashcardItem } from '../types';
import type {
  SeedBoardQuestionItem,
  SeedChapterItem,
  SeedCqItem,
  SeedExamItem,
  SeedLibraryResourceItem,
  SeedLessonItem,
  SeedMcqItem,
  SeedSubjectItem,
  SeedTopicItem,
} from './hscCurriculumPack';

export interface ClassMetaOption {
  id: AcademicClassId;
  levelId: 'junior-secondary' | 'secondary' | 'higher-secondary';
  academicYear:
    | 'Class 6'
    | 'Class 7'
    | 'Class 8'
    | 'Class 9'
    | 'Class 10'
    | 'HSC 1st Year'
    | 'HSC 2nd Year';
  nameBn: string;
  nameEn: string;
  order: number;
  hasGroups: boolean;
}

export const ALL_CLASS_OPTIONS: ClassMetaOption[] = [
  { id: 'class-6', levelId: 'junior-secondary', academicYear: 'Class 6', nameBn: '৬ষ্ঠ শ্রেণি', nameEn: 'Class 6', order: 1, hasGroups: false },
  { id: 'class-7', levelId: 'junior-secondary', academicYear: 'Class 7', nameBn: '৭ম শ্রেণি', nameEn: 'Class 7', order: 2, hasGroups: false },
  { id: 'class-8', levelId: 'junior-secondary', academicYear: 'Class 8', nameBn: '৮ম শ্রেণি', nameEn: 'Class 8', order: 3, hasGroups: false },
  { id: 'class-9', levelId: 'secondary', academicYear: 'Class 9', nameBn: '৯ম শ্রেণি (SSC)', nameEn: 'Class 9 (SSC)', order: 4, hasGroups: true },
  { id: 'class-10', levelId: 'secondary', academicYear: 'Class 10', nameBn: '১০ম শ্রেণি (SSC)', nameEn: 'Class 10 (SSC)', order: 5, hasGroups: true },
  { id: 'hsc-1st', levelId: 'higher-secondary', academicYear: 'HSC 1st Year', nameBn: 'একাদশ / HSC ১ম বর্ষ', nameEn: 'HSC 1st Year (Class 11)', order: 6, hasGroups: true },
  { id: 'hsc-2nd', levelId: 'higher-secondary', academicYear: 'HSC 2nd Year', nameBn: 'দ্বাদশ / HSC ২য় বর্ষ', nameEn: 'HSC 2nd Year (Class 12)', order: 7, hasGroups: true },
];

export const SCHOOL_SUBJECTS_PACK: SeedSubjectItem[] = [
  // Class 6 (General)
  { id: 'c6-bangla', classId: 'class-6', groupIds: ['general'], code: '601', nameBn: 'বাংলা (৬ষ্ঠ শ্রেণি)', nameEn: 'Bangla (Class 6)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c6-english', classId: 'class-6', groupIds: ['general'], code: '602', nameBn: 'ইংরেজি (৬ষ্ঠ শ্রেণি)', nameEn: 'English (Class 6)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c6-math', classId: 'class-6', groupIds: ['general'], code: '603', nameBn: 'গণিত (৬ষ্ঠ শ্রেণি)', nameEn: 'Mathematics (Class 6)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 8, isPublished: true },
  { id: 'c6-science', classId: 'class-6', groupIds: ['general'], code: '604', nameBn: 'বিজ্ঞান (৬ষ্ঠ শ্রেণি)', nameEn: 'General Science (Class 6)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 8, isPublished: true },
  { id: 'c6-ict', classId: 'class-6', groupIds: ['general'], code: '605', nameBn: 'ডিজিটাল প্রযুক্তি / ICT (৬ষ্ঠ)', nameEn: 'ICT & Digital Tech (Class 6)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c6-bgs', classId: 'class-6', groupIds: ['general'], code: '606', nameBn: 'ইতিহাস ও সামাজিক বিজ্ঞান / BGS (৬ষ্ঠ)', nameEn: 'History, Social Science & BGS (Class 6)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c6-life-livelihood', classId: 'class-6', groupIds: ['general'], code: '607', nameBn: 'জীবন ও জীবিকা (৬ষ্ঠ শ্রেণি)', nameEn: 'Life & Livelihood (Class 6)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c6-health', classId: 'class-6', groupIds: ['general'], code: '608', nameBn: 'স্বাস্থ্য সুরক্ষা (৬ষ্ঠ শ্রেণি)', nameEn: 'Wellbeing & Health Protection (Class 6)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c6-art-culture', classId: 'class-6', groupIds: ['general'], code: '609', nameBn: 'শিল্প ও সংস্কৃতি (৬ষ্ঠ শ্রেণি)', nameEn: 'Arts & Culture (Class 6)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c6-religion', classId: 'class-6', groupIds: ['general'], code: '610', nameBn: 'ধর্ম ও নৈতিক শিক্ষা (৬ষ্ঠ শ্রেণি)', nameEn: 'Religion & Moral Education (Class 6)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },

  // Class 7 (General)
  { id: 'c7-bangla', classId: 'class-7', groupIds: ['general'], code: '701', nameBn: 'বাংলা (৭ম শ্রেণি)', nameEn: 'Bangla (Class 7)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c7-english', classId: 'class-7', groupIds: ['general'], code: '702', nameBn: 'ইংরেজি (৭ম শ্রেণি)', nameEn: 'English (Class 7)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c7-math', classId: 'class-7', groupIds: ['general'], code: '703', nameBn: 'গণিত (৭ম শ্রেণি)', nameEn: 'Mathematics (Class 7)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 8, isPublished: true },
  { id: 'c7-science', classId: 'class-7', groupIds: ['general'], code: '704', nameBn: 'বিজ্ঞান (৭ম শ্রেণি)', nameEn: 'General Science (Class 7)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 8, isPublished: true },
  { id: 'c7-bgs', classId: 'class-7', groupIds: ['general'], code: '705', nameBn: 'বাংলাদেশ ও বিশ্বপরিচয় (৭ম)', nameEn: 'Bangladesh & Global Studies (Class 7)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c7-ict', classId: 'class-7', groupIds: ['general'], code: '706', nameBn: 'ডিজিটাল প্রযুক্তি / ICT (৭ম)', nameEn: 'ICT & Digital Tech (Class 7)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c7-history-social', classId: 'class-7', groupIds: ['general'], code: '707', nameBn: 'ইতিহাস ও সামাজিক বিজ্ঞান (৭ম শ্রেণি)', nameEn: 'History & Social Science (Class 7)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c7-life-livelihood', classId: 'class-7', groupIds: ['general'], code: '708', nameBn: 'জীবন ও জীবিকা (৭ম শ্রেণি)', nameEn: 'Life & Livelihood (Class 7)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c7-health', classId: 'class-7', groupIds: ['general'], code: '709', nameBn: 'স্বাস্থ্য সুরক্ষা (৭ম শ্রেণি)', nameEn: 'Wellbeing & Health Protection (Class 7)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c7-art-culture', classId: 'class-7', groupIds: ['general'], code: '710', nameBn: 'শিল্প ও সংস্কৃতি (৭ম শ্রেণি)', nameEn: 'Arts & Culture (Class 7)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c7-religion', classId: 'class-7', groupIds: ['general'], code: '711', nameBn: 'ধর্ম ও নৈতিক শিক্ষা (৭ম শ্রেণি)', nameEn: 'Religion & Moral Education (Class 7)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },

  // Class 8 (General)
  { id: 'c8-bangla', classId: 'class-8', groupIds: ['general'], code: '801', nameBn: 'বাংলা (৮ম শ্রেণি)', nameEn: 'Bangla (Class 8)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 8, isPublished: true },
  { id: 'c8-english', classId: 'class-8', groupIds: ['general'], code: '802', nameBn: 'ইংরেজি (৮ম শ্রেণি)', nameEn: 'English (Class 8)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 8, isPublished: true },
  { id: 'c8-math', classId: 'class-8', groupIds: ['general'], code: '803', nameBn: 'গণিত (৮ম শ্রেণি)', nameEn: 'Mathematics (Class 8)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 10, isPublished: true },
  { id: 'c8-science', classId: 'class-8', groupIds: ['general'], code: '804', nameBn: 'বিজ্ঞান (৮ম শ্রেণি)', nameEn: 'General Science (Class 8)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 10, isPublished: true },
  { id: 'c8-ict', classId: 'class-8', groupIds: ['general'], code: '805', nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি (৮ম)', nameEn: 'ICT (Class 8)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c8-bgs', classId: 'class-8', groupIds: ['general'], code: '806', nameBn: 'ইতিহাস ও সামাজিক বিজ্ঞান / BGS (৮ম)', nameEn: 'History, Social Science & BGS (Class 8)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 7, isPublished: true },
  { id: 'c8-life-livelihood', classId: 'class-8', groupIds: ['general'], code: '807', nameBn: 'জীবন ও জীবিকা (৮ম শ্রেণি)', nameEn: 'Life & Livelihood (Class 8)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c8-health', classId: 'class-8', groupIds: ['general'], code: '808', nameBn: 'স্বাস্থ্য সুরক্ষা (৮ম শ্রেণি)', nameEn: 'Wellbeing & Health Protection (Class 8)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c8-art-culture', classId: 'class-8', groupIds: ['general'], code: '809', nameBn: 'শিল্প ও সংস্কৃতি (৮ম শ্রেণি)', nameEn: 'Arts & Culture (Class 8)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c8-religion', classId: 'class-8', groupIds: ['general'], code: '810', nameBn: 'ধর্ম ও নৈতিক শিক্ষা (৮ম শ্রেণি)', nameEn: 'Religion & Moral Education (Class 8)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },

  // Class 9 (SSC Foundation)
  { id: 'c9-bangla', classId: 'class-9', groupIds: ['science', 'humanities', 'business-studies'], code: '901', nameBn: 'বাংলা ১ম ও ২য় (৯ম শ্রেণি)', nameEn: 'Bangla (Class 9)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 8, isPublished: true },
  { id: 'c9-english', classId: 'class-9', groupIds: ['science', 'humanities', 'business-studies'], code: '907', nameBn: 'ইংরেজি (৯ম শ্রেণি)', nameEn: 'English (Class 9)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 8, isPublished: true },
  { id: 'c9-math', classId: 'class-9', groupIds: ['science', 'humanities', 'business-studies'], code: '909', nameBn: 'সাধারণ গণিত (৯ম শ্রেণি)', nameEn: 'General Mathematics (Class 9)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 10, isPublished: true },
  { id: 'c9-ict', classId: 'class-9', groupIds: ['science', 'humanities', 'business-studies'], code: '954', nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি (৯ম শ্রেণি)', nameEn: 'ICT (Class 9)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c9-religion', classId: 'class-9', groupIds: ['science', 'humanities', 'business-studies'], code: '911', nameBn: 'ধর্ম ও নৈতিক শিক্ষা (৯ম শ্রেণি)', nameEn: 'Religion & Moral Education (Class 9)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c9-bgs', classId: 'class-9', groupIds: ['science', 'business-studies'], code: '950', nameBn: 'বাংলাদেশ ও বিশ্বপরিচয় (৯ম শ্রেণি)', nameEn: 'Bangladesh & Global Studies (Class 9)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 8, isPublished: true },
  { id: 'c9-gen-science', classId: 'class-9', groupIds: ['humanities', 'business-studies'], code: '927', nameBn: 'সাধারণ বিজ্ঞান (৯ম শ্রেণি)', nameEn: 'General Science (Class 9)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 8, isPublished: true },
  { id: 'c9-physics', classId: 'class-9', groupIds: ['science'], code: '936', nameBn: 'পদার্থবিজ্ঞান (৯ম শ্রেণি)', nameEn: 'Physics (Class 9)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 7, isPublished: true },
  { id: 'c9-chemistry', classId: 'class-9', groupIds: ['science'], code: '937', nameBn: 'রসায়ন (৯ম শ্রেণি)', nameEn: 'Chemistry (Class 9)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c9-biology', classId: 'class-9', groupIds: ['science'], code: '938', nameBn: 'জীববিজ্ঞান (৯ম শ্রেণি)', nameEn: 'Biology (Class 9)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 7, isPublished: true },
  { id: 'c9-higher-math', classId: 'class-9', groupIds: ['science'], code: '926', nameBn: 'উচ্চতর গণিত (৯ম শ্রেণি)', nameEn: 'Higher Mathematics (Class 9)', isCompulsory: false, isOptional: true, paper: 'Single', chapterCount: 7, isPublished: true },
  { id: 'c9-history', classId: 'class-9', groupIds: ['humanities'], code: '953', nameBn: 'বাংলাদেশ ও বিশ্বসভ্যতার ইতিহাস (৯ম)', nameEn: 'History & World Civilization (Class 9)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 7, isPublished: true },
  { id: 'c9-economics', classId: 'class-9', groupIds: ['humanities'], code: '941', nameBn: 'অর্থনীতি (৯ম শ্রেণি)', nameEn: 'Economics (Class 9)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c9-civics', classId: 'class-9', groupIds: ['humanities'], code: '940', nameBn: 'পৌরনীতি ও নাগরিকতা (৯ম শ্রেণি)', nameEn: 'Civics & Citizenship (Class 9)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c9-geography', classId: 'class-9', groupIds: ['humanities'], code: '910', nameBn: 'ভূগোল ও পরিবেশ (৯ম শ্রেণি)', nameEn: 'Geography & Environment (Class 9)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c9-accounting', classId: 'class-9', groupIds: ['business-studies'], code: '946', nameBn: 'হিসাববিজ্ঞান (৯ম শ্রেণি)', nameEn: 'Accounting (Class 9)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 7, isPublished: true },
  { id: 'c9-finance', classId: 'class-9', groupIds: ['business-studies'], code: '952', nameBn: 'ফিন্যান্স ও ব্যাংকিং (৯ম শ্রেণি)', nameEn: 'Finance & Banking (Class 9)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c9-business-ent', classId: 'class-9', groupIds: ['business-studies'], code: '943', nameBn: 'ব্যবসায় উদ্যোগ (৯ম শ্রেণি)', nameEn: 'Business Entrepreneurship (Class 9)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },

  // Class 10 (SSC Exam)
  { id: 'c10-bangla', classId: 'class-10', groupIds: ['science', 'humanities', 'business-studies'], code: '101', nameBn: 'বাংলা ১ম ও ২য় (১০ম / SSC)', nameEn: 'Bangla 1st & 2nd (Class 10 / SSC)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 12, isPublished: true },
  { id: 'c10-english', classId: 'class-10', groupIds: ['science', 'humanities', 'business-studies'], code: '107', nameBn: 'ইংরেজি ১ম ও ২য় (১০ম / SSC)', nameEn: 'English 1st & 2nd (Class 10 / SSC)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 12, isPublished: true },
  { id: 'c10-math', classId: 'class-10', groupIds: ['science', 'humanities', 'business-studies'], code: '109', nameBn: 'সাধারণ গণিত (১০ম / SSC)', nameEn: 'General Mathematics (Class 10 / SSC)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 17, isPublished: true },
  { id: 'c10-ict', classId: 'class-10', groupIds: ['science', 'humanities', 'business-studies'], code: '154', nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি (SSC)', nameEn: 'ICT (Class 10 / SSC)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 6, isPublished: true },
  { id: 'c10-religion', classId: 'class-10', groupIds: ['science', 'humanities', 'business-studies'], code: '111', nameBn: 'ধর্ম ও নৈতিক শিক্ষা (SSC)', nameEn: 'Religion & Moral Education (Class 10 / SSC)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 5, isPublished: true },
  { id: 'c10-bgs', classId: 'class-10', groupIds: ['science', 'business-studies'], code: '150', nameBn: 'বাংলাদেশ ও বিশ্বপরিচয় (SSC)', nameEn: 'Bangladesh & Global Studies (Class 10 / SSC)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 16, isPublished: true },
  { id: 'c10-gen-science', classId: 'class-10', groupIds: ['humanities', 'business-studies'], code: '127', nameBn: 'সাধারণ বিজ্ঞান (SSC)', nameEn: 'General Science (Class 10 / SSC)', isCompulsory: true, isOptional: false, paper: 'Single', chapterCount: 14, isPublished: true },
  { id: 'c10-physics', classId: 'class-10', groupIds: ['science'], code: '136', nameBn: 'পদার্থবিজ্ঞান (১০ম / SSC)', nameEn: 'Physics (Class 10 / SSC)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 14, isPublished: true },
  { id: 'c10-chemistry', classId: 'class-10', groupIds: ['science'], code: '137', nameBn: 'রসায়ন (১০ম / SSC)', nameEn: 'Chemistry (Class 10 / SSC)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 12, isPublished: true },
  { id: 'c10-biology', classId: 'class-10', groupIds: ['science'], code: '138', nameBn: 'জীববিজ্ঞান (১০ম / SSC)', nameEn: 'Biology (Class 10 / SSC)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 14, isPublished: true },
  { id: 'c10-higher-math', classId: 'class-10', groupIds: ['science'], code: '126', nameBn: 'উচ্চতর গণিত (১০ম / SSC)', nameEn: 'Higher Mathematics (Class 10 / SSC)', isCompulsory: false, isOptional: true, paper: 'Single', chapterCount: 14, isPublished: true },
  { id: 'c10-history', classId: 'class-10', groupIds: ['humanities'], code: '153', nameBn: 'বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা (SSC)', nameEn: 'History & World Civilization (Class 10 / SSC)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 14, isPublished: true },
  { id: 'c10-economics', classId: 'class-10', groupIds: ['humanities'], code: '141', nameBn: 'অর্থনীতি (১০ম / SSC)', nameEn: 'Economics (Class 10 / SSC)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 10, isPublished: true },
  { id: 'c10-civics', classId: 'class-10', groupIds: ['humanities'], code: '140', nameBn: 'পৌরনীতি ও নাগরিকতা (SSC)', nameEn: 'Civics & Citizenship (Class 10 / SSC)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 11, isPublished: true },
  { id: 'c10-geography', classId: 'class-10', groupIds: ['humanities'], code: '110', nameBn: 'ভূগোল ও পরিবেশ (SSC)', nameEn: 'Geography & Environment (Class 10 / SSC)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 10, isPublished: true },
  { id: 'c10-accounting', classId: 'class-10', groupIds: ['business-studies'], code: '146', nameBn: 'হিসাববিজ্ঞান (১০ম / SSC)', nameEn: 'Accounting (Class 10 / SSC)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 12, isPublished: true },
  { id: 'c10-finance', classId: 'class-10', groupIds: ['business-studies'], code: '152', nameBn: 'ফিন্যান্স ও ব্যাংকিং (১০ম / SSC)', nameEn: 'Finance & Banking (Class 10 / SSC)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 13, isPublished: true },
  { id: 'c10-business-ent', classId: 'class-10', groupIds: ['business-studies'], code: '143', nameBn: 'ব্যবসায় উদ্যোগ (SSC)', nameEn: 'Business Entrepreneurship (Class 10 / SSC)', isCompulsory: false, isOptional: false, paper: 'Single', chapterCount: 12, isPublished: true },
];

export const SCHOOL_CHAPTERS_PACK: SeedChapterItem[] = [
  { id: 'c6-math-ch1', subjectId: 'c6-math', order: 1, titleBn: 'স্বাভাবিক সংখ্যা ও ভগ্নাংশ', titleEn: 'Natural Numbers & Fractions', summaryBn: 'স্থানীয় মান, মৌলিক সংখ্যা, গ.সা.গু ও ল.সা.গু এবং ভগ্নাংশের ক্রিয়া।', summaryEn: 'Place value, primes, HCF, LCM, and operations on fractions.', isPublished: true },
  { id: 'c6-sci-ch1', subjectId: 'c6-science', order: 1, titleBn: 'বৈজ্ঞানিক প্রক্রিয়া ও পরিমাপ', titleEn: 'Scientific Process & Measurement', summaryBn: 'মৌলিক ও যৌগিক রাশি, SI একক এবং ক্ষেত্রফল-আয়তন পরিমাপ।', summaryEn: 'Fundamental quantities, SI units, and area/volume measurement.', isPublished: true },
  { id: 'c6-ban-ch1', subjectId: 'c6-bangla', order: 1, titleBn: 'মাতৃভাষা ও গদ্য-পদ্য পাঠ', titleEn: 'Mother Tongue Prose & Poetry', summaryBn: 'সঠিক উচ্চারণ, শব্দার্থ ও ভাবসম্প্রসারণের প্রাথমিক ধারণা।', summaryEn: 'Pronunciation, vocabulary, and comprehension basics.', isPublished: true },
  { id: 'c6-eng-ch1', subjectId: 'c6-english', order: 1, titleBn: 'Going to a New School & Parts of Speech', titleEn: 'Going to a New School & Parts of Speech', summaryBn: 'Reading comprehension, nouns, pronouns, and polite dialogue.', summaryEn: 'Reading comprehension, nouns, pronouns, and everyday dialogue.', isPublished: true },
  { id: 'c6-bgs-ch1', subjectId: 'c6-bgs', order: 1, titleBn: 'বাংলাদেশের ইতিহাস ও প্রাচীন সভ্যতা', titleEn: 'History of Bangladesh & Ancient Civilizations', summaryBn: 'বাংলার প্রাচীন জনপদ, মুক্তিযুদ্ধ ও সামাজিক দায়িত্ববোধ।', summaryEn: 'Ancient Bengal janapadas, Liberation War, and civic values.', isPublished: true },
  { id: 'c7-math-ch1', subjectId: 'c7-math', order: 1, titleBn: 'মূলদ ও অমূলদ সংখ্যা এবং সূচক', titleEn: 'Rational, Irrational Numbers & Exponents', summaryBn: 'বর্গমূল, ঘনমূল এবং সূচকের মৌলিক নিয়মাবলি।', summaryEn: 'Square roots, cube roots, and fundamental laws of exponents.', isPublished: true },
  { id: 'c7-sci-ch1', subjectId: 'c7-science', order: 1, titleBn: 'নিম্নশ্রেণির জীব ও কোষীয় সংগঠন', titleEn: 'Lower Organisms & Cellular Organization', summaryBn: 'ভাইরাস, ব্যাকটেরিয়া, ছত্রাক এবং উদ্ভিদ ও প্রাণী কোষের গঠন।', summaryEn: 'Viruses, bacteria, fungi, and plant vs animal cell structure.', isPublished: true },
  { id: 'c7-ict-ch1', subjectId: 'c7-ict', order: 1, titleBn: 'ডিজিটাল সমস্যার সমাধান ও সাইবার নিরাপত্তা', titleEn: 'Digital Problem Solving & Cyber Safety', summaryBn: 'তথ্য যাচাই, নিরাপদ পাসওয়ার্ড ও স্প্রেডশিট পরিচিতি।', summaryEn: 'Fact checking, password hygiene, and spreadsheet basics.', isPublished: true },
  { id: 'c7-bgs-ch1', subjectId: 'c7-bgs', order: 1, titleBn: 'বাংলাদেশের মুক্তিসংগ্রাম ও সামাজিক পরিবর্তন', titleEn: 'Freedom Struggle & Social Change in Bangladesh', summaryBn: 'ভাষা আন্দোলন থেকে স্বাধিকার সংগ্রাম এবং প্রবীণ ও শিশু অধিকার।', summaryEn: 'Language movement to autonomy and civic responsibilities.', isPublished: true },
  { id: 'c8-math-ch1', subjectId: 'c8-math', order: 1, titleBn: 'প্যাটার্ন, মুনাফা ও বীজগণিতীয় সূত্র', titleEn: 'Patterns, Profit & Algebraic Identities', summaryBn: 'ফিবোনাচ্চি সংখ্যা, সরল ও চক্রবৃদ্ধি মুনাফা এবং ঘন নির্ণয়ের সূত্র।', summaryEn: 'Fibonacci patterns, simple/compound profit, and algebraic cube identities.', isPublished: true },
  { id: 'c8-sci-ch1', subjectId: 'c8-science', order: 1, titleBn: 'পৃথিবী ও মহাকর্ষ এবং রাসায়নিক বিক্রিয়া', titleEn: 'Earth, Gravitation & Chemical Reactions', summaryBn: 'অভিকর্ষজ ত্বরণ g, ভর বনাম ওজন এবং সংযোজন-বিয়োজন বিক্রিয়া।', summaryEn: 'Gravitational acceleration g, mass vs weight, and chemical reactions.', isPublished: true },
  { id: 'c8-ict-ch1', subjectId: 'c8-ict', order: 1, titleBn: 'তথ্য ও যোগাযোগ প্রযুক্তির গুরুত্ব ও নেটওয়ার্ক', titleEn: 'Importance of ICT & Computer Networks', summaryBn: 'টপোলজি (স্টার, বাস, রিং), রাউটার, সুইচ ও সাইবার নিরাপত্তা।', summaryEn: 'Network topologies, routers, switches, and cyber safety.', isPublished: true },
  { id: 'c8-bgs-ch1', subjectId: 'c8-bgs', order: 1, titleBn: 'ঔপনিবেশিক যুগ, মুক্তিযুদ্ধ ও বাংলাদেশ রাষ্ট্র', titleEn: 'Colonial Era, Liberation War & Statehood', summaryBn: 'বাংলায় ঔপনিবেশিক শাসন, ১৯৭১-এর মুক্তিযুদ্ধ ও জাতিসংঘে বাংলাদেশ।', summaryEn: 'Colonial Bengal, 1971 Liberation War, and UN peacekeeping role.', isPublished: true },
  { id: 'c9-math-ch1', subjectId: 'c9-math', order: 1, titleBn: 'সেট ও ফাংশন ও বীজগাণিতিক রাশি', titleEn: 'Sets, Functions & Algebraic Expressions', summaryBn: 'সংযোগ সেট, ছেদ সেট, ভেনচিত্র এবং উৎপাদকে বিশ্লেষণ।', summaryEn: 'Union, intersection, Venn diagrams, and algebraic factorization.', isPublished: true },
  { id: 'c9-phy-ch2', subjectId: 'c9-physics', order: 2, titleBn: 'গতি (Motion)', titleEn: 'Motion & Equations of Kinematics', summaryBn: 'দূরত্ব, সরণ, বেগ, ত্বরণ এবং গতির চারটি সমীকরণ।', summaryEn: 'Distance, displacement, velocity, acceleration, and kinematic equations.', isPublished: true },
  { id: 'c9-chem-ch3', subjectId: 'c9-chemistry', order: 3, titleBn: 'পদার্থের গঠন (Atomic Structure)', titleEn: 'Structure of Matter', summaryBn: 'পারমাণবিক সংখ্যা, ভর সংখ্যা, আইসোটোপ ও শক্তিস্তরে ইলেকট্রন বিন্যাস।', summaryEn: 'Atomic number, mass number, isotopes, and electron configuration.', isPublished: true },
  { id: 'c9-ict-ch1', subjectId: 'c9-ict', order: 1, titleBn: 'তথ্য প্রযুক্তি, ই-লার্নিং ও কম্পিউটার ট্রাবলশুটিং', titleEn: 'ICT, E-Learning & Troubleshooting', summaryBn: 'একুশ শতকের ডিজিটাল বাংলাদেশ ও কম্পিউটার রক্ষণাবেক্ষণ।', summaryEn: 'Digital Bangladesh services and basic hardware troubleshooting.', isPublished: true },
  { id: 'c9-bgs-ch1', subjectId: 'c9-bgs', order: 1, titleBn: 'পূর্ব বাংলার আন্দোলন ও জাতীয়তাবাদের উত্থান', titleEn: 'Rise of Bengali Nationalism (1947–1970)', summaryBn: '১৯৫২-এর ভাষা আন্দোলন, ৫৪-এর যুক্তফ্রন্ট, ৬৬-এর ছয় দফা ও ৬৯-এর গণঅভ্যুত্থান।', summaryEn: 'Language Movement, Six-Point Demand, and 1969 Mass Uprising.', isPublished: true },
  { id: 'c9-hmath-ch1', subjectId: 'c9-higher-math', order: 1, titleBn: 'সেট, ফাংশন ও বীজগাণিতিক রাশি (উচ্চতর)', titleEn: 'Advanced Sets, Functions & Polynomials', summaryBn: 'এক-এক ও সার্বিক ফাংশন, ভাগশেষ উপপাদ্য ও উৎপাদক উপপাদ্য।', summaryEn: 'One-to-one/onto functions, remainder theorem, and factor theorem.', isPublished: true },
  { id: 'c10-ban-ch1', subjectId: 'c10-bangla', order: 1, titleBn: 'গদ্য, কবিতা ও ব্যাকরণ (SSC চূড়ান্ত প্রস্তুতি)', titleEn: 'SSC Bangla Literature & Grammar', summaryBn: 'প্রমিত বানান, সমাস, উপসর্গ ও সৃজনশীল গদ্য-কবিতা বিশ্লেষণ।', summaryEn: 'Bangla grammar, compounds, prefixes, and literature CQ analysis.', isPublished: true },
  { id: 'c10-eng-ch1', subjectId: 'c10-english', order: 1, titleBn: 'Grammar, Right Form of Verbs & Reading (SSC)', titleEn: 'SSC English Grammar & Reading Comprehension', summaryBn: 'Narration, Voice, Tag Questions, Connectors ও Seen Passage।', summaryEn: 'Narration, voice change, connectors, and reading comprehension.', isPublished: true },
  { id: 'c10-bgs-ch1', subjectId: 'c10-bgs', order: 1, titleBn: 'বাংলাদেশের ভূ-প্রকৃতি, জলবায়ু ও অর্থনীতি (SSC)', titleEn: 'Geography, Climate & Economy of Bangladesh (SSC)', summaryBn: 'সৌরজগৎ, নদীর গতিপথ, জলবায়ু পরিবর্তন ও জাতীয় আয়।', summaryEn: 'River systems, climate impact, national income, and SDG targets.', isPublished: true },
  { id: 'c10-gensci-ch1', subjectId: 'c10-gen-science', order: 1, titleBn: 'উন্নততর জীবনধারা ও জৈবিক প্রক্রিয়া (SSC)', titleEn: 'Nutrition, Blood & Everyday Science (SSC)', summaryBn: 'ভিটামিন, BMI, রক্তের গ্রুপ, এসিড-ক্ষারক ও তড়িৎ প্রবাহ।', summaryEn: 'Nutrition, BMI, blood groups, acids/bases, and household electricity.', isPublished: true },
  { id: 'c10-math-ch9', subjectId: 'c10-math', order: 9, titleBn: 'ত্রিকোণমিতিক অনুপাত (SSC)', titleEn: 'Trigonometric Ratios (SSC)', summaryBn: 'sin, cos, tan অনুপাত, ০°–৯০° মান এবং দূরত্ব-উচ্চতা বিষয়ক সমস্যা।', summaryEn: 'sin, cos, tan ratios, standard angles, and height-distance problems.', isPublished: true },
  { id: 'c10-phy-ch4', subjectId: 'c10-physics', order: 4, titleBn: 'কাজ, ক্ষমতা ও শক্তি (SSC)', titleEn: 'Work, Power & Energy (SSC)', summaryBn: 'গতিশক্তি, বিভবশক্তি, কর্মদক্ষতা ও শক্তির নিত্যতা সূত্র।', summaryEn: 'Kinetic energy, potential energy, efficiency, and conservation of energy.', isPublished: true },
  { id: 'c10-chem-ch6', subjectId: 'c10-chemistry', order: 6, titleBn: 'মোলের ধারণা ও রাসায়নিক গণনা', titleEn: 'Mole Concept & Stoichiometry', summaryBn: 'অ্যাভোগাড্রো সংখ্যা, মোলার দ্রবণ, লিমিটিং বিক্রিয়ক ও উৎপাদের শতকরা পরিমাণ।', summaryEn: 'Avogadro constant, molarity, limiting reactant, and percentage yield.', isPublished: true },
  { id: 'c10-bio-ch4', subjectId: 'c10-biology', order: 4, titleBn: 'জীবনীশক্তি (সালোকসংশ্লেষণ ও শ্বসন)', titleEn: 'Bioenergetics (Photosynthesis & Respiration)', summaryBn: 'ATP, ক্লোরোফিল, সালোকসংশ্লেষণ ও সবাত-অবাত শ্বসন।', summaryEn: 'ATP, chlorophyll, photosynthesis, and aerobic/anaerobic respiration.', isPublished: true },
  { id: 'c10-acc-ch2', subjectId: 'c10-accounting', order: 2, titleBn: 'লেনদেন ও দুতরফা দাখিলা পদ্ধতি', titleEn: 'Transactions & Double Entry System', summaryBn: 'হিসাব সমীকরণ A = L + E, ডেবিট-ক্রেডিট ও জাবেদা।', summaryEn: 'Accounting equation A = L + E, debit-credit rules, and journals.', isPublished: true },
  { id: 'c10-eco-ch2', subjectId: 'c10-economics', order: 2, titleBn: 'চাহিদা, যোগান ও ভারসাম্য দাম', titleEn: 'Demand, Supply & Market Equilibrium', summaryBn: 'চাহিদা বিধি, যোগান রেখা এবং বাজারে ভারসাম্য দাম ও পরিমাণ নির্ধারণ।', summaryEn: 'Law of demand, supply curve, and market equilibrium determination.', isPublished: true },
  { id: 'c10-busent-ch1', subjectId: 'c10-business-ent', order: 1, titleBn: 'ব্যবসায় পরিচিতি ও আত্মকর্মসংস্থান (SSC)', titleEn: 'Business Introduction & Self-Employment (SSC)', summaryBn: 'ব্যবসায়ের প্রকারভেদ, ব্যবসায় পরিকল্পনা ও উদ্যোক্তার গুণাবলি।', summaryEn: 'Types of business, entrepreneurship traits, and business plans.', isPublished: true },
];

export const SCHOOL_TOPICS_PACK: SeedTopicItem[] = [
  { id: 'tp-c6-lcm', subjectId: 'c6-math', chapterId: 'c6-math-ch1', order: 1, titleBn: 'মৌলিক উৎপাদকে গ.সা.গু ও ল.সা.গু', titleEn: 'HCF & LCM via Prime Factorization', isPublished: true },
  { id: 'tp-c8-profit', subjectId: 'c8-math', chapterId: 'c8-math-ch1', order: 1, titleBn: 'সরল ও চক্রবৃদ্ধি মুনাফা', titleEn: 'Simple & Compound Profit', isPublished: true },
  { id: 'tp-c10-trig', subjectId: 'c10-math', chapterId: 'c10-math-ch9', order: 1, titleBn: 'ত্রিকোণমিতিক অভেদ ও মান নির্ণয়', titleEn: 'Trigonometric Identities & Values', isPublished: true },
  { id: 'tp-c10-mole', subjectId: 'c10-chemistry', chapterId: 'c10-chem-ch6', order: 1, titleBn: 'মোল, মোলারিটি ও লিমিটিং বিক্রিয়ক', titleEn: 'Mole, Molarity & Limiting Reactant', isPublished: true },
];

export const SCHOOL_LESSONS_PACK: SeedLessonItem[] = [
  {
    id: 'lesson-c6-math-1',
    subjectId: 'c6-math',
    chapterId: 'c6-math-ch1',
    order: 1,
    titleBn: 'গ.সা.গু ও ল.সা.গু সহজ নিয়ম (৬ষ্ঠ শ্রেণি)',
    titleEn: 'Easy Rules for HCF & LCM (Class 6)',
    contentMarkdown: `## ১. গ.সা.গু (HCF) ও ল.সা.গু (LCM)
- **গ.সা.গু (গরিষ্ঠ সাধারণ গুণনীয়ক):** প্রদত্ত সংখ্যাগুলোর সাধারণ মৌলিক উৎপাদকগুলোর গুণফল।
- **ল.সা.গু (লঘিষ্ঠ সাধারণ গুণিতক):** প্রতিটি মৌলিক উৎপাদকের সর্বোচ্চ ঘাত নিয়ে গুণফল।
- **গুরুত্বপূর্ণ সূত্র:** দুটি সংখ্যার গুণফল = তাদের গ.সা.গু × ল.সা.গু।`,
    keyPoints: [
      '১ কোনো মৌলিক সংখ্যা নয় এবং ২ একমাত্র জোড় মৌলিক সংখ্যা।',
      'দুটি সংখ্যার গ.সা.গু ১ হলে তাদেরকে পরস্পর সহমৌলিক (Co-prime) বলে।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-c8-math-1',
    subjectId: 'c8-math',
    chapterId: 'c8-math-ch1',
    order: 1,
    titleBn: 'সরল ও চক্রবৃদ্ধি মুনাফা (৮ম শ্রেণি)',
    titleEn: 'Simple & Compound Profit (Class 8)',
    contentMarkdown: `## ১. সরল মুনাফার সূত্র
- **সরল মুনাফা:** I = P × n × r
- **মুনাফা-আসল:** A = P + I = P(1 + nr)

## ২. চক্রবৃদ্ধি মুনাফার সূত্র
- **সবৃদ্ধিমূল:** C = P(1 + r)ⁿ
- **চক্রবৃদ্ধি মুনাফা:** C − P`,
    keyPoints: [
      'বার্ষিক মুনাফার হার r% হলে সূত্রে r/100 বসাতে হয়।',
      '১ম বছরের ক্ষেত্রে সরল মুনাফা ও চক্রবৃদ্ধি মুনাফা সমান থাকে।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-c9-phy-1',
    subjectId: 'c9-physics',
    chapterId: 'c9-phy-ch2',
    order: 1,
    titleBn: 'গতির সমীকরণ ও লেখচিত্র (৯ম শ্রেণি)',
    titleEn: 'Kinematic Equations & Graphs (Class 9)',
    contentMarkdown: `## গতির ৪টি প্রধান সমীকরণ (সুষম ত্বরণ a)
1. v = u + at
2. s = ((u + v) / 2) × t
3. s = ut + ½at²
4. v² = u² + 2as

- **সমবেগে (a = 0) চললে:** s = vt।`,
    keyPoints: [
      'স্থির অবস্থান থেকে যাত্রা শুরু করলে আদিবেগ u = 0 হয়।',
      'ব্রেক চেপে থামলে শেষবেগ v = 0 এবং ত্বরণ ঋণাত্মক (মন্দন) হয়।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-c10-math-1',
    subjectId: 'c10-math',
    chapterId: 'c10-math-ch9',
    order: 1,
    titleBn: 'SSC ত্রিকোণমিতিক অনুপাত ও মান সারণি',
    titleEn: 'SSC Trigonometric Ratios & Standard Angles',
    contentMarkdown: `## ১. মৌলিক অনুপাত (সমকোণী ত্রিভুজে)
- sin θ = লম্ব / অতিভুজ
- cos θ = ভূমি / অতিভুজ
- tan θ = লম্ব / ভূমি = sin θ / cos θ

## ২. তিনটি প্রধান অভেদ
- sin²θ + cos²θ = 1
- sec²θ − tan²θ = 1
- cosec²θ − cot²θ = 1`,
    keyPoints: [
      'sin 30° = ½, cos 60° = ½ এবং tan 45° = 1।',
      'sin²θ + cos²θ = 1 সকল কোণের জন্যই সত্য।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-c10-bgs-1',
    subjectId: 'c10-bgs',
    chapterId: 'c10-bgs-ch1',
    order: 1,
    titleBn: 'বাংলাদেশের মুক্তিযুদ্ধ ও জাতীয় ঐতিহ্য (SSC BGS)',
    titleEn: 'Liberation War & National Heritage (SSC BGS)',
    contentMarkdown: `## ১. স্বাধিকার থেকে স্বাধীনতা (১৯৫২–১৯৭১)
- **১৯৫২:** ভাষা আন্দোলন (২১শে ফেব্রুয়ারি আন্তর্জাতিক মাতৃভাষা দিবস)।
- **১৯৬৬:** ৬ দফা দাবি — বাঙালির মুক্তির সনদ (লাহোরে বঙ্গবন্ধু শেখ মুজিবুর রহমান উপস্থাপন করেন)।
- **১৯৭১:** ২৬শে মার্চ স্বাধীনতা ঘোষণা ও ১৬ই ডিসেম্বর বিজয় অর্জন।`,
    keyPoints: [
      'ছয় দফাকে বাঙালি জাতির ম্যাগনাকার্টা বলা হয়।',
      '১৭ই এপ্রিল ১৯৭১ মেহেরপুরের বৈদ্যনাথতলায় মুজিবনগর সরকার শপথ গ্রহণ করে।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-c10-gensci-1',
    subjectId: 'c10-gen-science',
    chapterId: 'c10-gensci-ch1',
    order: 1,
    titleBn: 'BMI, পুষ্টি ও রক্তের গ্রুপ (SSC সাধারণ বিজ্ঞান)',
    titleEn: 'BMI, Balanced Nutrition & Blood Groups (SSC General Science)',
    contentMarkdown: `## ১. বডি মাস ইনডেক্স (BMI)
- সূত্র: BMI = ওজন (kg) / (উচ্চতা m)²
- আদর্শ পরিসর: 18.5 – 24.9।

## ২. রক্তের ABO গ্রুপ
- সর্বজনীন দাতা (Universal Donor): O নেগেটিভ।
- সর্বজনীন গ্রহীতা (Universal Acceptor): AB পজিটিভ।`,
    keyPoints: [
      '৬টি খাদ্য উপাদান: শর্করা, আমিষ, স্নেহ, ভিটামিন, খনিজ লবণ ও পানি।',
      'ভিটামিন C-এর অভাবে স্কার্ভি ও ভিটামিন D-এর অভাবে রিকেটস রোগ হয়।',
    ],
    isPublished: true,
  },
];

export const SCHOOL_MCQS_PACK: SeedMcqItem[] = [
  // Class 6 MCQs
  {
    id: 'mcq-c6-math-1',
    questionText: 'সবচেয়ে ছোট মৌলিক সংখ্যা কোনটি?',
    options: ['১', '২', '৩', '০'],
    correctIndex: 1,
    explanation: '১ মৌলিক সংখ্যা নয়। ২ হলো সবচেয়ে ছোট এবং একমাত্র জোড় মৌলিক সংখ্যা।',
    subjectId: 'c6-math',
    chapterId: 'c6-math-ch1',
    difficulty: 'easy',
    source: 'NCTB ৬ষ্ঠ শ্রেণি অনুশীলনী',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'mcq-c6-math-2',
    questionText: 'দুটি সংখ্যার গ.সা.গু ৬ এবং ল.সা.গু ৩৬। একটি সংখ্যা ১২ হলে অপর সংখ্যাটি কত?',
    options: ['১৮', '২৪', '১২', '৩০'],
    correctIndex: 0,
    explanation: 'অপর সংখ্যা = (গ.সা.গু × ল.সা.গু) / প্রদত্ত সংখ্যা = (৬ × ৩৬) / ১২ = ১৮।',
    subjectId: 'c6-math',
    chapterId: 'c6-math-ch1',
    difficulty: 'medium',
    source: 'NCTB ৬ষ্ঠ শ্রেণি অনুশীলনী',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'mcq-c6-sci-1',
    questionText: 'আন্তর্জাতিক পদ্ধতিতে (SI) ভরের মূল একক কোনটি?',
    options: ['গ্রাম', 'কিলোগ্রাম', 'লিটার', 'মিটার'],
    correctIndex: 1,
    explanation: 'SI পদ্ধতিতে ভরের মৌলিক একক হলো কিলোগ্রাম (kg)।',
    subjectId: 'c6-science',
    chapterId: 'c6-sci-ch1',
    difficulty: 'easy',
    source: 'NCTB ৬ষ্ঠ শ্রেণি বিজ্ঞান',
    verificationStatus: 'verified',
    isPublished: true,
  },
  // Class 7 MCQs
  {
    id: 'mcq-c7-math-1',
    questionText: '√2 একটি কোন ধরনের সংখ্যা?',
    options: ['মৌলিক সংখ্যা', 'স্বাভাবিক সংখ্যা', 'অমূলদ সংখ্যা', 'পূর্ণ সংখ্যা'],
    correctIndex: 2,
    explanation: '২ পূর্ণবর্গ সংখ্যা না হওয়ায় √2-কে p/q আকারে প্রকাশ করা যায় না; তাই এটি অমূলদ সংখ্যা।',
    subjectId: 'c7-math',
    chapterId: 'c7-math-ch1',
    difficulty: 'easy',
    source: 'NCTB ৭ম শ্রেণি গণিত',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'mcq-c7-sci-1',
    questionText: 'উদ্ভিদ কোষে থাকে কিন্তু প্রাণী কোষে থাকে না কোনটি?',
    options: ['মাইটোকন্ড্রিয়া', 'কোষ প্রাচীর', 'নিউক্লিয়াস', 'রাইবোসোম'],
    correctIndex: 1,
    explanation: 'উদ্ভিদ কোষে সেলুলোজ নির্মিত জড় কোষ প্রাচীর ও প্লাস্টিড থাকে, যা প্রাণী কোষে অনুপস্থিত।',
    subjectId: 'c7-science',
    chapterId: 'c7-sci-ch1',
    difficulty: 'easy',
    source: 'NCTB ৭ম শ্রেণি বিজ্ঞান',
    verificationStatus: 'verified',
    isPublished: true,
  },
  // Class 8 MCQs
  {
    id: 'mcq-c8-math-1',
    questionText: 'বার্ষিক ১০% মুনাফায় ২০০০ টাকার ২ বছরের সরল মুনাফা কত টাকা?',
    options: ['২০০ টাকা', '৪০০ টাকা', '৪২০ টাকা', '৫০০ টাকা'],
    correctIndex: 1,
    explanation: 'I = Pnr = ২০০০ × ২ × (১০/১০০) = ৪০০ টাকা।',
    subjectId: 'c8-math',
    chapterId: 'c8-math-ch1',
    difficulty: 'medium',
    source: 'NCTB ৮ম শ্রেণি অনুশীলনী',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'mcq-c8-sci-1',
    questionText: 'পৃথিবীর পৃষ্ঠে অভিকর্ষজ ত্বরণ g-এর আদর্শ মান কত?',
    options: ['9.8 m/s²', '8.9 m/s²', '10.8 m/s²', '6.67 m/s²'],
    correctIndex: 0,
    explanation: 'পৃথিবী পৃষ্ঠে অভিকর্ষজ ত্বরণের আদর্শ মান 9.8 m/s²।',
    subjectId: 'c8-science',
    chapterId: 'c8-sci-ch1',
    difficulty: 'easy',
    source: 'NCTB ৮ম শ্রেণি বিজ্ঞান',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'mcq-c8-ict-1',
    questionText: 'কোন নেটওয়ার্ক টপোলজিতে কেন্দ্রীয় হাব বা সুইচ ব্যবহৃত হয়?',
    options: ['বাস টপোলজি', 'রিং টপোলজি', 'স্টার টপোলজি', 'মেশ টপোলজি'],
    correctIndex: 2,
    explanation: 'স্টার টপোলজিতে প্রতিটি কম্পিউটার একটি কেন্দ্রীয় হাব বা সুইচের সাথে যুক্ত থাকে।',
    subjectId: 'c8-ict',
    chapterId: 'c8-ict-ch1',
    difficulty: 'easy',
    source: 'NCTB ৮ম শ্রেণি ICT',
    verificationStatus: 'verified',
    isPublished: true,
  },
  // Class 9 MCQs
  {
    id: 'mcq-c9-math-1',
    questionText: 'A = {1, 2, 3} এবং B = {2, 3, 4} হলে A ∩ B কত?',
    options: ['{1, 4}', '{2, 3}', '{1, 2, 3, 4}', '∅'],
    correctIndex: 1,
    explanation: 'ছেদ সেট A ∩ B-তে উভয় সেটের সাধারণ উপাদান {2, 3} থাকবে।',
    subjectId: 'c9-math',
    chapterId: 'c9-math-ch1',
    difficulty: 'easy',
    source: 'NCTB ৯ম-১০ম শ্রেণি গণিত অনুশীলনী',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'mcq-c9-phy-1',
    questionText: 'একটি গাড়ি স্থির অবস্থা থেকে 2 m/s² সুষম ত্বরণে যাত্রা করলে ৫ সেকেন্ড পর বেগ কত হবে?',
    options: ['5 m/s', '10 m/s', '15 m/s', '20 m/s'],
    correctIndex: 1,
    explanation: 'v = u + at = 0 + 2 × 5 = 10 m/s।',
    subjectId: 'c9-physics',
    chapterId: 'c9-phy-ch2',
    difficulty: 'medium',
    source: 'NCTB ৯ম শ্রেণি পদার্থবিজ্ঞান',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'mcq-c9-chem-1',
    questionText: 'কার্বনের পারমাণবিক সংখ্যা ৬ হলে এর সর্বশেষ শক্তিস্তরে কতটি ইলেকট্রন থাকে?',
    options: ['২টি', '৪টি', '৬টি', '৮টি'],
    correctIndex: 1,
    explanation: 'কার্বন (৬) এর ইলেকট্রন বিন্যাস ২, ৪; অর্থাৎ সর্ববহিঃস্থ স্তরে ৪টি ইলেকট্রন আছে।',
    subjectId: 'c9-chemistry',
    chapterId: 'c9-chem-ch3',
    difficulty: 'easy',
    source: 'NCTB ৯ম শ্রেণি রসায়ন',
    verificationStatus: 'verified',
    isPublished: true,
  },
  // Class 10 / SSC MCQs
  {
    id: 'mcq-c10-math-1',
    questionText: 'sin θ = ½ হলে θ-এর মান কত (0° ≤ θ ≤ 90°)?',
    options: ['30°', '45°', '60°', '90°'],
    correctIndex: 0,
    explanation: 'sin 30° = ½, তাই θ = 30°।',
    subjectId: 'c10-math',
    chapterId: 'c10-math-ch9',
    difficulty: 'easy',
    source: 'SSC ঢাকা বোর্ড ২০২৩ অনুশীলন',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'mcq-c10-phy-1',
    questionText: '2 kg ভরের একটি বস্তু 4 m/s বেগে গতিশীল হলে এর গতিশক্তি কত জুল?',
    options: ['8 J', '16 J', '32 J', '4 J'],
    correctIndex: 1,
    explanation: 'Ek = ½mv² = ½ × 2 × 4² = 16 জুল।',
    subjectId: 'c10-physics',
    chapterId: 'c10-phy-ch4',
    difficulty: 'medium',
    source: 'SSC রাজশাহী বোর্ড ২০২২ অনুশীলন',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'mcq-c10-chem-1',
    questionText: 'প্রমাণ তাপমাত্রা ও চাপে (STP) ১ মোল যেকোনো গ্যাসের আয়তন কত?',
    options: ['22.4 লিটার', '24.8 লিটার', '18.0 লিটার', '11.2 লিটার'],
    correctIndex: 0,
    explanation: 'STP-তে (0°C ও 1 atm) ১ মোল আদর্শ গ্যাসের আয়তন 22.4 লিটার।',
    subjectId: 'c10-chemistry',
    chapterId: 'c10-chem-ch6',
    difficulty: 'easy',
    source: 'SSC চট্টগ্রাম বোর্ড ২০২৩',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'mcq-c10-bio-1',
    questionText: 'সালোকসংশ্লেষণ প্রক্রিয়ায় কোন গ্যাস উপজাত হিসেবে নির্গত হয়?',
    options: ['কার্বন ডাই-অক্সাইড', 'অক্সিজেন', 'নাইট্রোজেন', 'মিথেন'],
    correctIndex: 1,
    explanation: 'সবুজ উদ্ভিদ সালোকসংশ্লেষণে শর্করা তৈরির পাশাপাশি অক্সিজেন (O₂) গ্যাস নির্গত করে।',
    subjectId: 'c10-biology',
    chapterId: 'c10-bio-ch4',
    difficulty: 'easy',
    source: 'NCTB SSC জীববিজ্ঞান',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'mcq-c10-acc-1',
    questionText: 'আসবাবপত্র ক্রয় ২০,০০০ টাকা — এটি হিসাব সমীকরণে কীভাবে প্রভাব ফেলবে?',
    options: [
      'একটি সম্পদ বাড়বে ও একটি সম্পদ কমবে',
      'সম্পদ বাড়বে ও দায় বাড়বে',
      'আয় বাড়বে ও ব্যয় কমবে',
      'মালিকানা স্বত্ব কমবে',
    ],
    correctIndex: 0,
    explanation: 'আসবাবপত্র (সম্পদ) বৃদ্ধি পাবে এবং নগদ টাকা (সম্পদ) হ্রাস পাবে।',
    subjectId: 'c10-accounting',
    chapterId: 'c10-acc-ch2',
    difficulty: 'medium',
    source: 'SSC হিসাববিজ্ঞান বোর্ড প্রস্তুতি',
    verificationStatus: 'verified',
    isPublished: true,
  },
];

export const SCHOOL_CQS_PACK: SeedCqItem[] = [
  {
    id: 'cq-c8-math-1',
    stem: 'রিফাত বার্ষিক ৮% মুনাফায় ব্যাংকে ২৫,০০০ টাকা জমা রাখলেন।',
    partKa: 'সরল মুনাফার সূত্রটি লেখো।',
    partKha: 'উক্ত আসলের ৩ বছরের সরল মুনাফা কত হবে?',
    partGa: '২ বছরের চক্রবৃদ্ধি মুনাফা ও সরল মুনাফার পার্থক্য নির্ণয় করো।',
    partGha: 'একই হারে কত বছরে সরল মুনাফা-আসল দ্বিগুণ হবে তা বিশ্লেষণ করো।',
    modelAnswerKa: 'সরল মুনাফা I = P × n × r, যেখানে P = আসল, n = সময় (বছর), r = মুনাফার হার।',
    modelAnswerKha: 'I = ২৫০০০ × ৩ × (৮/১০০) = ৬,০০০ টাকা।',
    modelAnswerGa: '২ বছরের চক্রবৃদ্ধি মূল C = ২৫০০০(১ + ০.০৮)² = ২৯,১৬০ টাকা। চক্রবৃদ্ধি মুনাফা ৪,১৬০ টাকা। সরল মুনাফা ৪,০০০ টাকা। পার্থক্য ১৬০ টাকা।',
    modelAnswerGha: 'মুনাফা-আসল দ্বিগুণ হলে I = P = ২৫,০০০। অতএব n = I/(Pr) = ১/০.০৮ = ১২.৫ বছর।',
    markingGuideline: 'ক=১, খ=২ (সূত্রে ১ + উত্তরে ১), গ=৩, ঘ=৪।',
    subjectId: 'c8-math',
    chapterId: 'c8-math-ch1',
    source: 'NCTB ৮ম শ্রেণি সৃজনশীল',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'cq-c10-phy-1',
    stem: '50 kg ভরের একজন শিক্ষার্থী সিঁড়ি বেয়ে 20 সেকেন্ডে 10 m উঁচু ছাদে উঠল। (g = 9.8 m/s²)',
    partKa: 'ক্ষমতা কাকে বলে?',
    partKha: 'একটি বস্তুর উপর বল প্রয়োগ করলেও কাজ শূন্য হতে পারে — ব্যাখ্যা করো।',
    partGa: 'শিক্ষার্থীর কৃতকাজ কত জুল তা নির্ণয় করো।',
    partGha: 'শিক্ষার্থীর ক্ষমতা কত ওয়াট ছিল এবং সে 15 সেকেন্ডে উঠলে ক্ষমতার কী পরিবর্তন হতো?',
    modelAnswerKa: 'একক সময়ে সম্পাদিত কাজের পরিমাণকে ক্ষমতা বলে (P = W/t)।',
    modelAnswerKha: 'W = Fs cos θ। যদি বল ও সরণের মধ্যবর্তী কোণ ৯০° হয় বা সরণ শূন্য হয়, তবে কাজ শূন্য হবে।',
    modelAnswerGa: 'কৃতকাজ W = mgh = 50 × 9.8 × 10 = 4900 J।',
    modelAnswerGha: '২০ সেকেন্ডে ক্ষমতা P₁ = 4900/20 = 245 W। ১৫ সেকেন্ডে ক্ষমতা P₂ = 4900/15 = 326.67 W; অর্থাৎ ক্ষমতা ৮১.৬৭ ওয়াট বৃদ্ধি পেত।',
    markingGuideline: 'ক=১, খ=২, গ=৩ (সূত্র+মান+একক), ঘ=৪।',
    subjectId: 'c10-physics',
    chapterId: 'c10-phy-ch4',
    source: 'SSC পদার্থবিজ্ঞান বোর্ড প্রস্তুতি',
    verificationStatus: 'verified',
    isPublished: true,
  },
];

export const SCHOOL_BOARD_QUESTIONS_PACK: SeedBoardQuestionItem[] = [
  {
    id: 'bq-ssc-dhaka-2024-math',
    board: 'Dhaka',
    year: 2024,
    groupId: 'science',
    subjectId: 'c10-math',
    chapterId: 'c10-math-ch9',
    questionType: 'cq',
    content: 'SSC ঢাকা বোর্ড ২০২৪ (সাধারণ গণিত): sin A + cos A = √2 হলে প্রমাণ করো যে A = 45° এবং tan²A + cot²A-এর মান নির্ণয় করো।',
    source: 'Dhaka Board SSC 2024',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'bq-ssc-raj-2023-phy',
    board: 'Rajshahi',
    year: 2023,
    groupId: 'science',
    subjectId: 'c10-physics',
    chapterId: 'c10-phy-ch4',
    questionType: 'cq',
    content: 'SSC রাজশাহী বোর্ড ২০২৩ (পদার্থবিজ্ঞান): একটি ইঞ্জিন প্রতি মিনিটে ২০০০ লিটার পানি ২০ মিটার উচ্চতায় তোলে। কর্মদক্ষতা ৭০% হলে ইঞ্জিনের প্রদত্ত ক্ষমতা কত?',
    source: 'Rajshahi Board SSC 2023',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'bq-ssc-syl-2022-acc',
    board: 'Sylhet',
    year: 2022,
    groupId: 'business-studies',
    subjectId: 'c10-accounting',
    chapterId: 'c10-acc-ch2',
    questionType: 'cq',
    content: 'SSC সিলেট বোর্ড ২০২২ (হিসাববিজ্ঞান): জনাব করিমের জানুয়ারি মাসের লেনদেনসমূহ থেকে হিসাব সমীকরণের উপর প্রভাব বিবরণী ছকে দেখাও।',
    source: 'Sylhet Board SSC 2022',
    verificationStatus: 'verified',
    isPublished: true,
  },
  {
    id: 'bq-ssc-cum-2021-chem',
    board: 'Cumilla',
    year: 2021,
    groupId: 'science',
    subjectId: 'c10-chemistry',
    chapterId: 'c10-chem-ch6',
    questionType: 'mcq',
    content: 'SSC কুমিল্লা বোর্ড ২০২১ (রসায়ন): 250 mL 0.5 M Na₂CO₃ দ্রবণ তৈরি করতে কত গ্রাম Na₂CO₃ প্রয়োজন? (উত্তর: 13.25 g)',
    source: 'Cumilla Board SSC 2021',
    verificationStatus: 'verified',
    isPublished: true,
  },
];

export const SCHOOL_EXAMS_PACK: SeedExamItem[] = [
  {
    id: 'exam-c8-foundation',
    title: '৮ম শ্রেণি গণিত ও বিজ্ঞান ফাউন্ডেশন মডেল টেস্ট',
    instructions: '৬ষ্ঠ–৮ম শ্রেণির মৌলিক ধারণা যাচাইয়ের জন্য বিনামূল্যের মডেল টেস্ট। প্রতিটি সঠিক উত্তরে ১ নম্বর।',
    subjectId: 'c8-math',
    groupId: 'general',
    questionIds: ['mcq-c8-math-1', 'mcq-c8-sci-1', 'mcq-c8-ict-1'],
    durationMinutes: 10,
    totalMarks: 3,
    negativeMarkingPerWrong: 0,
    availableFrom: '2024-01-01T00:00:00.000Z',
    availableUntil: '2029-12-31T23:59:59.000Z',
    resultReleaseAt: '2024-01-01T00:00:00.000Z',
    isPublished: true,
  },
  {
    id: 'exam-ssc-science-drill',
    title: 'SSC বিজ্ঞান চূড়ান্ত মডেল টেস্ট (গণিত, পদার্থ, রসায়ন, জীব)',
    instructions: 'SSC বোর্ড পরীক্ষার আদলে সময়নিষ্ঠ অনুশীলন পরীক্ষা। ভুল উত্তরের জন্য ০.২৫ নেগেটিভ মার্কিং প্রযোজ্য।',
    subjectId: 'c10-physics',
    groupId: 'science',
    questionIds: ['mcq-c10-math-1', 'mcq-c10-phy-1', 'mcq-c10-chem-1', 'mcq-c10-bio-1'],
    durationMinutes: 15,
    totalMarks: 4,
    negativeMarkingPerWrong: 0.25,
    availableFrom: '2024-01-01T00:00:00.000Z',
    availableUntil: '2029-12-31T23:59:59.000Z',
    resultReleaseAt: '2024-01-01T00:00:00.000Z',
    isPublished: true,
  },
];

export const SCHOOL_RESOURCES_PACK: SeedLibraryResourceItem[] = [
  {
    id: 'res-c8-formulas',
    subjectId: 'c8-math',
    chapterId: 'c8-math-ch1',
    resourceType: 'formula_sheet',
    titleBn: '৬ষ্ঠ–৮ম শ্রেণি গণিত ও বিজ্ঞান — জরুরি সূত্র সারসংক্ষেপ',
    titleEn: 'Class 6–8 Math & Science Essential Formulas',
    summary: 'পাটিগণিত, মুনাফা, বর্গ-ঘন সূত্র এবং পরিমাপের সব দরকারি সূত্র একত্রে।',
    contentOrUrl: `# ৬ষ্ঠ–৮ম শ্রেণি গণিত সূত্রাবলি
- (a + b)² = a² + 2ab + b²
- (a − b)² = a² − 2ab + b²
- a² − b² = (a + b)(a − b)
- সরল মুনাফা I = Pnr, চক্রবৃদ্ধি মূল C = P(1 + r)ⁿ
- ত্রিভুজের ক্ষেত্রফল = ½ × ভূমি × উচ্চতা`,
    isPublished: true,
  },
  {
    id: 'res-ssc-formula-sheet',
    subjectId: 'c10-physics',
    chapterId: 'c10-phy-ch4',
    resourceType: 'formula_sheet',
    titleBn: 'SSC বিজ্ঞান — পদার্থ, রসায়ন ও ত্রিকোণমিতি সূত্র শিট',
    titleEn: 'SSC Science — Physics, Chemistry & Trigonometry Formula Sheet',
    summary: '৯ম–১০ম শ্রেণি ও SSC পরীক্ষার আগে দ্রুত রিভিশনের জন্য সম্পূর্ণ সূত্র তালিকা।',
    contentOrUrl: `# SSC বিজ্ঞান রিভিশন সূত্র
## ১. পদার্থবিজ্ঞান
- গতি: v = u + at, s = ut + ½at², v² = u² + 2as
- বল ও কাজ: F = ma, W = Fs, Ek = ½mv², Ep = mgh, P = W/t

## ২. রসায়ন
- মোল n = w/M = V(STP)/22.4 = (S × V_mL)/1000

## ৩. ত্রিকোণমিতি
- sin²θ + cos²θ = 1, sec²θ − tan²θ = 1`,
    isPublished: true,
  },
  {
    id: 'res-ssc-humanities-business-notes',
    subjectId: 'c10-accounting',
    chapterId: 'c10-acc-ch2',
    resourceType: 'revision_sheet',
    titleBn: 'SSC ব্যবসায় শিক্ষা ও মানবিক — হিসাব সমীকরণ ও অর্থনীতি রিভিশন',
    titleEn: 'SSC Business & Humanities — Accounting Equation & Economics Summary',
    summary: '৯ম–১০ম শ্রেণির হিসাববিজ্ঞান, ফিন্যান্স, ব্যবসায় উদ্যোগ, অর্থনীতি ও BGS মূল পয়েন্ট।',
    contentOrUrl: `# SSC ব্যবসায় ও মানবিক দ্রুত রিভিশন শিট
## ১. হিসাববিজ্ঞান (A = L + E)
- বর্ধিত সমীকরণ: A = L + C + R − E − D
- সম্পদ ও ব্যয় বাড়লে ডেবিট, কমলে ক্রেডিট।
- দায়, মূলধন ও আয় বাড়লে ক্রেডিট, কমলে ডেবিট।

## ২. অর্থনীতি ও ফিন্যান্স
- চাহিদা বিধি: দাম বাড়লে চাহিদা কমে (অন্যান্য অবস্থা অপরিবর্তিত)।
- অর্থের সময়মূল্য: FV = PV(1 + i)ⁿ`,
    isPublished: true,
  },
];

export const SCHOOL_FLASHCARDS_PACK: FlashcardItem[] = [
  {
    id: 'fc-c8-profit',
    subjectId: 'c8-math',
    subjectLabelBn: 'গণিত (৮ম শ্রেণি)',
    subjectLabelEn: 'Math (Class 8)',
    topicBn: 'মুনাফা ও সবৃদ্ধিমূল',
    topicEn: 'Profit & Compound Principal',
    front: 'চক্রবৃদ্ধি সবৃদ্ধিমূল (C) নির্ণয়ের সূত্রটি কী?',
    back: 'C = P(1 + r)ⁿ এবং চক্রবৃদ্ধি মুনাফা = C − P।',
    tipBn: '১ম বছরে সরল ও চক্রবৃদ্ধি মুনাফা সর্বদা সমান।',
    tipEn: 'First-year simple and compound profit are identical.',
  },
  {
    id: 'fc-c10-trig',
    subjectId: 'c10-math',
    subjectLabelBn: 'সাধারণ গণিত (SSC)',
    subjectLabelEn: 'General Math (SSC)',
    topicBn: 'ত্রিকোণমিতিক মান',
    topicEn: 'Trigonometric Values',
    front: 'sin 30°, cos 60° এবং tan 45°-এর মান কত?',
    back: 'sin 30° = ½, cos 60° = ½, tan 45° = 1।',
    tipBn: 'sin ও cos পরস্পরের পূরক কোণে (90° − θ) সমান মান দেয়।',
    tipEn: 'sin θ = cos(90° − θ).',
  },
  {
    id: 'fc-c10-mole',
    subjectId: 'c10-chemistry',
    subjectLabelBn: 'রসায়ন (SSC)',
    subjectLabelEn: 'Chemistry (SSC)',
    topicBn: 'মোল ও মোলারিটি',
    topicEn: 'Mole & Molarity',
    front: 'অ্যাভোগাড্রো সংখ্যা ও STP-তে মোলার আয়তন কত?',
    back: 'Nₐ = 6.023 × 10²³ অণু/মোল এবং STP-তে ১ মোল গ্যাসের আয়তন 22.4 L।',
    tipBn: 'W = (S × M × V) / 1000 সূত্রটি SSC গাণিতিক সমস্যার জন্য অত্যন্ত জরুরি।',
    tipEn: 'Use W = (S × M × V_mL) / 1000 for molarity mass calculations.',
  },
];

export interface AcademicGlossaryEntry {
  termEn: string;
  termBn: string;
  subjectArea: string;
  definitionBn: string;
  definitionEn: string;
}

export const ACADEMIC_GLOSSARY: AcademicGlossaryEntry[] = [
  { termEn: 'Acceleration', termBn: 'ত্বরণ (a)', subjectArea: 'Physics', definitionBn: 'সময়ের সাথে বেগের পরিবর্তনের হার। একক: m/s²।', definitionEn: 'Rate of change of velocity with respect to time (m/s²).' },
  { termEn: 'Photosynthesis', termBn: 'সালোকসংশ্লেষণ', subjectArea: 'Biology', definitionBn: 'সূর্যালোক ও ক্লোরোফিলের উপস্থিতিতে CO₂ ও পানি থেকে শর্করা ও অক্সিজেন উৎপাদনের জৈব প্রক্রিয়া।', definitionEn: 'Process by which green plants synthesize glucose and oxygen from CO₂ and water using sunlight.' },
  { termEn: 'Isotope', termBn: 'আইসোটোপ', subjectArea: 'Chemistry', definitionBn: 'যেসব পরমাণুর প্রোটন সংখ্যা সমান কিন্তু ভরসংখ্যা বা নিউট্রন সংখ্যা ভিন্ন।', definitionEn: 'Atoms of the same element having equal proton number but different mass numbers.' },
  { termEn: 'Molarity', termBn: 'মোলারিটি (M)', subjectArea: 'Chemistry', definitionBn: 'নির্দিষ্ট তাপমাত্রায় প্রতি লিটার দ্রবণে দ্রবীভূত দ্রবের মোল সংখ্যা।', definitionEn: 'Number of moles of solute dissolved per liter of solution.' },
  { termEn: 'Ledger', termBn: 'খতিয়ান', subjectArea: 'Accounting', definitionBn: 'লেনদেনের শ্রেণিবদ্ধ ও স্থায়ী হিসাবের বই, যাকে সকল বইয়ের রাজা বলা হয়।', definitionEn: 'Principal book of classified permanent accounts.' },
  { termEn: 'Elasticity of Demand', termBn: 'চাহিদার স্থিতিস্থাপকতা', subjectArea: 'Economics', definitionBn: 'দামের শতাংশ পরিবর্তনের ফলে চাহিদার পরিমাণের শতাংশ পরিবর্তনের অনুপাত।', definitionEn: 'Responsiveness of quantity demanded to a percentage change in price.' },
  { termEn: 'Vector', termBn: 'ভেক্টর রাশি', subjectArea: 'Physics / Math', definitionBn: 'যে ভৌত রাশির মান ও দিক উভয়ই আছে (যেমন: বেগ, বল, সরণ)।', definitionEn: 'Physical quantity possessing both magnitude and direction.' },
  { termEn: 'Normalization', termBn: 'ডেটাবেজ নরমালাইজেশন', subjectArea: 'ICT', definitionBn: 'রিলেশনাল ডেটাবেজে তথ্যের পুনরাবৃত্তি কমিয়ে অখণ্ডতা নিশ্চিত করার প্রক্রিয়া।', definitionEn: 'Organizing database tables to reduce redundancy and improve data integrity.' },
];

export const ALL_SEED_SUBJECTS_PACK: SeedSubjectItem[] = [];
