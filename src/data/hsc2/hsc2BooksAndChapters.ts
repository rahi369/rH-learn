import type { Book, ExamCategory, HscGroupId } from '../../types';
import type { SeedChapterItem, SeedExamItem, SeedTopicItem } from '../hscCurriculumPack';

/**
 * Complete Class 12 / HSC 2nd Year (`hsc-2nd`) NCTB Textbooks Pack (19 subjects across
 * Compulsory, Science, Business Studies, and Humanities).
 * Matches exact subject IDs in `HSC_SUBJECTS_PACK` so existing progress & references stay intact.
 */
export const HSC2_BOOKS_PACK: Omit<Book, 'createdAt' | 'updatedAt'>[] = [
  // ---- Compulsory (All Groups) ----
  {
    id: 'book-hsc2-bangla-2nd',
    classId: 'hsc-2nd',
    subjectId: 'bangla-2nd',
    groupIds: ['science', 'humanities', 'business-studies'],
    paper: '2nd Paper',
    code: '102',
    titleBn: 'উচ্চ মাধ্যমিক বাংলা ব্যাকরণ ও নির্মিতি (বাংলা ২য় পত্র)',
    titleEn: 'HSC Bangla Grammar & Composition (2nd Paper)',
    publisher: 'NCTB',
    order: 1,
    isPublished: true,
  },
  {
    id: 'book-hsc2-english-2nd',
    classId: 'hsc-2nd',
    subjectId: 'english-2nd',
    groupIds: ['science', 'humanities', 'business-studies'],
    paper: '2nd Paper',
    code: '108',
    titleBn: 'ইংরেজি ২য় পত্র — ব্যাকরণ ও রচনা (HSC)',
    titleEn: 'HSC English Grammar & Composition (2nd Paper)',
    publisher: 'NCTB',
    order: 2,
    isPublished: true,
  },
  {
    id: 'book-hsc2-ict',
    classId: 'hsc-2nd',
    subjectId: 'ict-hsc',
    groupIds: ['science', 'humanities', 'business-studies'],
    paper: 'Single',
    code: '275',
    titleBn: 'তথ্য ও যোগাযোগ প্রযুক্তি (একাদশ–দ্বাদশ শ্রেণি)',
    titleEn: 'Information & Communication Technology (HSC ICT)',
    publisher: 'NCTB',
    order: 3,
    isPublished: true,
  },

  // ---- Science Group ----
  {
    id: 'book-hsc2-physics-2nd',
    classId: 'hsc-2nd',
    subjectId: 'physics-2nd',
    groupIds: ['science'],
    paper: '2nd Paper',
    code: '175',
    titleBn: 'পদার্থবিজ্ঞান ২য় পত্র (দ্বাদশ শ্রেণি)',
    titleEn: 'Physics 2nd Paper (HSC Class 12)',
    publisher: 'NCTB',
    order: 4,
    isPublished: true,
  },
  {
    id: 'book-hsc2-chemistry-2nd',
    classId: 'hsc-2nd',
    subjectId: 'chemistry-2nd',
    groupIds: ['science'],
    paper: '2nd Paper',
    code: '177',
    titleBn: 'রসায়ন ২য় পত্র (দ্বাদশ শ্রেণি)',
    titleEn: 'Chemistry 2nd Paper (HSC Class 12)',
    publisher: 'NCTB',
    order: 5,
    isPublished: true,
  },
  {
    id: 'book-hsc2-biology-2nd',
    classId: 'hsc-2nd',
    subjectId: 'biology-2nd',
    groupIds: ['science'],
    paper: '2nd Paper',
    code: '179',
    titleBn: 'জীববিজ্ঞান ২য় পত্র — প্রাণিবিজ্ঞান (দ্বাদশ শ্রেণি)',
    titleEn: 'Biology 2nd Paper — Zoology (HSC Class 12)',
    publisher: 'NCTB',
    order: 6,
    isPublished: true,
  },
  {
    id: 'book-hsc2-higher-math-2nd',
    classId: 'hsc-2nd',
    subjectId: 'higher-math-2nd',
    groupIds: ['science'],
    paper: '2nd Paper',
    code: '266',
    titleBn: 'উচ্চতর গণিত ২য় পত্র (দ্বাদশ শ্রেণি)',
    titleEn: 'Higher Mathematics 2nd Paper (HSC Class 12)',
    publisher: 'NCTB',
    order: 7,
    isPublished: true,
  },

  // ---- Business Studies Group ----
  {
    id: 'book-hsc2-accounting-2nd',
    classId: 'hsc-2nd',
    subjectId: 'accounting-2nd',
    groupIds: ['business-studies'],
    paper: '2nd Paper',
    code: '254',
    titleBn: 'হিসাববিজ্ঞান ২য় পত্র (দ্বাদশ শ্রেণি)',
    titleEn: 'Accounting 2nd Paper (HSC Class 12)',
    publisher: 'NCTB',
    order: 8,
    isPublished: true,
  },
  {
    id: 'book-hsc2-business-org-2nd',
    classId: 'hsc-2nd',
    subjectId: 'business-org-2nd',
    groupIds: ['business-studies'],
    paper: '2nd Paper',
    code: '278',
    titleBn: 'ব্যবসায় সংগঠন ও ব্যবস্থাপনা ২য় পত্র',
    titleEn: 'Business Organization & Management 2nd Paper',
    publisher: 'NCTB',
    order: 9,
    isPublished: true,
  },
  {
    id: 'book-hsc2-finance-2nd',
    classId: 'hsc-2nd',
    subjectId: 'finance-2nd',
    groupIds: ['business-studies'],
    paper: '2nd Paper',
    code: '293',
    titleBn: 'ফিন্যান্স, ব্যাংকিং ও বিমা ২য় পত্র',
    titleEn: 'Finance, Banking & Insurance 2nd Paper',
    publisher: 'NCTB',
    order: 10,
    isPublished: true,
  },
  {
    id: 'book-hsc2-production-mgmt-2nd',
    classId: 'hsc-2nd',
    subjectId: 'production-mgmt-2nd',
    groupIds: ['business-studies'],
    paper: '2nd Paper',
    code: '287',
    titleBn: 'উৎপাদন ব্যবস্থাপনা ও বিপণন ২য় পত্র',
    titleEn: 'Production Management & Marketing 2nd Paper',
    publisher: 'NCTB',
    order: 11,
    isPublished: true,
  },

  // ---- Humanities Group ----
  {
    id: 'book-hsc2-economics-2nd',
    classId: 'hsc-2nd',
    subjectId: 'economics-2nd',
    groupIds: ['humanities'],
    paper: '2nd Paper',
    code: '110',
    titleBn: 'অর্থনীতি ২য় পত্র — বাংলাদেশের অর্থনীতি',
    titleEn: 'Economics 2nd Paper — Bangladesh Economy',
    publisher: 'NCTB',
    order: 12,
    isPublished: true,
  },
  {
    id: 'book-hsc2-civics-2nd',
    classId: 'hsc-2nd',
    subjectId: 'civics-2nd',
    groupIds: ['humanities'],
    paper: '2nd Paper',
    code: '270',
    titleBn: 'পৌরনীতি ও সুশাসন ২য় পত্র',
    titleEn: 'Civics & Good Governance 2nd Paper',
    publisher: 'NCTB',
    order: 13,
    isPublished: true,
  },
  {
    id: 'book-hsc2-history-2nd',
    classId: 'hsc-2nd',
    subjectId: 'history-2nd',
    groupIds: ['humanities'],
    paper: '2nd Paper',
    code: '305',
    titleBn: 'ইতিহাস ২য় পত্র — আধুনিক বিশ্ব ইতিহাস',
    titleEn: 'History 2nd Paper — Modern World History',
    publisher: 'NCTB',
    order: 14,
    isPublished: true,
  },
  {
    id: 'book-hsc2-islamic-history-2nd',
    classId: 'hsc-2nd',
    subjectId: 'islamic-history-2nd',
    groupIds: ['humanities'],
    paper: '2nd Paper',
    code: '268',
    titleBn: 'ইসলামের ইতিহাস ও সংস্কৃতি ২য় পত্র',
    titleEn: 'Islamic History & Culture 2nd Paper',
    publisher: 'NCTB',
    order: 15,
    isPublished: true,
  },
  {
    id: 'book-hsc2-geography-2nd',
    classId: 'hsc-2nd',
    subjectId: 'geography-2nd',
    groupIds: ['humanities'],
    paper: '2nd Paper',
    code: '126',
    titleBn: 'ভূগোল ২য় পত্র — মানব ও অর্থনৈতিক ভূগোল',
    titleEn: 'Geography 2nd Paper — Human & Economic Geography',
    publisher: 'NCTB',
    order: 16,
    isPublished: true,
  },
  {
    id: 'book-hsc2-logic-2nd',
    classId: 'hsc-2nd',
    subjectId: 'logic-2nd',
    groupIds: ['humanities'],
    paper: '2nd Paper',
    code: '122',
    titleBn: 'যুক্তিবিদ্যা ২য় পত্র — আরোহ যুক্তিবিদ্যা',
    titleEn: 'Logic 2nd Paper — Inductive Logic',
    publisher: 'NCTB',
    order: 17,
    isPublished: true,
  },
  {
    id: 'book-hsc2-sociology-2nd',
    classId: 'hsc-2nd',
    subjectId: 'sociology-2nd',
    groupIds: ['humanities'],
    paper: '2nd Paper',
    code: '118',
    titleBn: 'সমাজবিজ্ঞান ২য় পত্র — বাংলাদেশের সমাজ ও সংস্কৃতি',
    titleEn: 'Sociology 2nd Paper — Society & Culture of Bangladesh',
    publisher: 'NCTB',
    order: 18,
    isPublished: true,
  },
  {
    id: 'book-hsc2-psychology-2nd',
    classId: 'hsc-2nd',
    subjectId: 'psychology-2nd',
    groupIds: ['humanities', 'science'],
    paper: '2nd Paper',
    code: '124',
    titleBn: 'মনোবিজ্ঞান ২য় পত্র (দ্বাদশ শ্রেণি)',
    titleEn: 'Psychology 2nd Paper (HSC Class 12)',
    publisher: 'NCTB',
    order: 19,
    isPublished: true,
  },
];

/**
 * Complete missing NCTB chapters for ALL 18 HSC 2nd Year (`*-2nd`) subjects.
 * Existing chapter IDs in `HSC_CHAPTERS_PACK` are intentionally NOT repeated here
 * so there are zero ID collisions.
 */
export const HSC2_CHAPTERS_PACK: SeedChapterItem[] = [
  // ---- Bangla 2nd Paper (existing: ban2-ch-1) ----
  { id: 'ban2-ch-2', subjectId: 'bangla-2nd', bookId: 'book-hsc2-bangla-2nd', order: 2, titleBn: 'বাংলা বানানের নিয়ম', titleEn: 'Rules of Bangla Spelling', summaryBn: 'তৎসম ও অতৎসম শব্দের বানান, ণত্ব-ষত্ব বিধান ও বাংলা একাডেমি প্রমিত বানান রীতি', summaryEn: 'Tatsama, non-tatsama rules, Natva/Shatva rules, and Bangla Academy standards', isPublished: true },
  { id: 'ban2-ch-3', subjectId: 'bangla-2nd', bookId: 'book-hsc2-bangla-2nd', order: 3, titleBn: 'বাংলা ভাষার ব্যাকরণিক শব্দশ্রেণি', titleEn: 'Grammatical Word Classes', summaryBn: 'বিশেষ্য, সর্বনাম, বিশেষণ, ক্রিয়া, ক্রিয়াবিশেষণ, যোজক, অনুসর্গ ও আবেগ শব্দ', summaryEn: 'Eight grammatical word classes in standard Bangla syntax', isPublished: true },
  { id: 'ban2-ch-4', subjectId: 'bangla-2nd', bookId: 'book-hsc2-bangla-2nd', order: 4, titleBn: 'বাংলা শব্দ গঠন (উপসর্গ, প্রত্যয় ও সমাস)', titleEn: 'Word Formation (Prefix, Suffix & Samasa)', summaryBn: 'বাংলা/তৎসম/বিদেশি উপসর্গ, কৃৎ ও তদ্ধিত প্রত্যয় এবং ছয় প্রকার সমাস', summaryEn: 'Prefixes, primary/secondary suffixes, and compound words (Samasa)', isPublished: true },
  { id: 'ban2-ch-5', subjectId: 'bangla-2nd', bookId: 'book-hsc2-bangla-2nd', order: 5, titleBn: 'বাক্যতত্ত্ব ও বাক্য রূপান্তর', titleEn: 'Syntax & Sentence Transformation', summaryBn: 'সার্থক বাক্যের গুণ (আকাঙ্ক্ষা, আসত্তি, যোগ্যতা), সরল-জটিল-যৌগিক ও বাচ্য রূপান্তর', summaryEn: 'Qualities of a valid sentence and transformation between clause types', isPublished: true },
  { id: 'ban2-ch-6', subjectId: 'bangla-2nd', bookId: 'book-hsc2-bangla-2nd', order: 6, titleBn: 'বাংলা ভাষার অপপ্রয়োগ ও শুদ্ধপ্রয়োগ', titleEn: 'Common Errors & Correct Usage', summaryBn: 'বচন, লিঙ্গ, বাহুল্যদোষ, বানান ও বাগধারা জনিত অশুদ্ধি সংশোধন', summaryEn: 'Fixing redundancy, gender/number, and idiomatic errors in Bangla prose', isPublished: true },
  { id: 'ban2-ch-7', subjectId: 'bangla-2nd', bookId: 'book-hsc2-bangla-2nd', order: 7, titleBn: 'পারিভাষিক শব্দ ও অনুবাদ', titleEn: 'Technical Terminology & Translation', summaryBn: 'প্রশাসনিক ও প্রাতিষ্ঠানিক পারিভাষিক শব্দ এবং ভাবানুবাদ কৌশল', summaryEn: 'Official Bengali equivalents and idiomatic English-to-Bangla translation', isPublished: true },
  { id: 'ban2-ch-8', subjectId: 'bangla-2nd', bookId: 'book-hsc2-bangla-2nd', order: 8, titleBn: 'দিনলিপি, প্রতিবেদন ও ভাষণ লিখন', titleEn: 'Diary, Report & Speech Writing', summaryBn: 'সংবাদপত্র ও প্রাতিষ্ঠানিক প্রতিবেদন, দিনলিপি ও অনুষ্ঠানের ভাষণ কাঠামো', summaryEn: 'Format and tone for press reports, diaries, and formal speeches', isPublished: true },
  { id: 'ban2-ch-9', subjectId: 'bangla-2nd', bookId: 'book-hsc2-bangla-2nd', order: 9, titleBn: 'বৈদ্যুতিন চিঠি, আবেদনপত্র ও ক্ষুদেবার্তা', titleEn: 'Email, Formal Application & SMS', summaryBn: 'চাকরির আবেদনপত্র, অধ্যক্ষ বরাবর দরখাস্ত, ইমেইল ও আনুষ্ঠানিক পত্র লিখন', summaryEn: 'Job applications, principal letters, and formal emails', isPublished: true },
  { id: 'ban2-ch-10', subjectId: 'bangla-2nd', bookId: 'book-hsc2-bangla-2nd', order: 10, titleBn: 'সারাংশ, সারমর্ম, ভাবসম্প্রসারণ ও সংলাপ/খুদেগল্প', titleEn: 'Summary, Expansion, Dialogue & Short Story', summaryBn: 'সারাংশ/সারমর্মের সংক্ষিপ্ততা, ভাবসম্প্রসারণের যুক্তিধারা এবং প্রবন্ধ রচনা', summaryEn: 'Concise summaries, idea expansion, dialogues, and formal essays', isPublished: true },

  // ---- English 2nd Paper (existing: eng2-ch-1) ----
  { id: 'eng2-ch-2', subjectId: 'english-2nd', bookId: 'book-hsc2-english-2nd', order: 2, titleBn: 'বিশেষ শব্দ ও বাক্যাংশের ব্যবহার (Words & Phrases)', titleEn: 'Special Uses of Words & Phrases', summaryBn: 'was born, have to, would rather, had better, let alone, as soon as, it/there', summaryEn: 'Contextual cloze completion with standard HSC modal and idiomatic phrases', isPublished: true },
  { id: 'eng2-ch-3', subjectId: 'english-2nd', bookId: 'book-hsc2-english-2nd', order: 3, titleBn: 'কমপ্লিটিং সেন্টেন্সেস (Conditionals ও Clauses)', titleEn: 'Completing Sentences', summaryBn: 'First/Second/Third conditional, lest, so...that, too...to, no sooner...than', summaryEn: 'Clause completion rules, conditionals, and common proverbs', isPublished: true },
  { id: 'eng2-ch-4', subjectId: 'english-2nd', bookId: 'book-hsc2-english-2nd', order: 4, titleBn: 'রাইট ফর্ম অব ভার্বস (Right Form of Verbs)', titleEn: 'Right Form of Verbs', summaryBn: 'Subject-verb agreement, tense shift, passive voice, gerund ও participle', summaryEn: 'Finite/non-finite verbs, tense consistency, and passive structures', isPublished: true },
  { id: 'eng2-ch-5', subjectId: 'english-2nd', bookId: 'book-hsc2-english-2nd', order: 5, titleBn: 'ন্যারেশন স্টাইল পরিবর্তন (Passage Narration)', titleEn: 'Narrative Style (Direct & Indirect)', summaryBn: 'Assertive, interrogative, imperative, optative ও exclamatory সংলাপ রূপান্তর', summaryEn: 'Multi-speaker passage narration with reporting verbs and pronoun shifts', isPublished: true },
  { id: 'eng2-ch-6', subjectId: 'english-2nd', bookId: 'book-hsc2-english-2nd', order: 6, titleBn: 'মডিফায়ারস (Pre- & Post-Modifiers)', titleEn: 'Use of Modifiers', summaryBn: 'Determiner, intensifier, participle, appositive, infinitive ও adverbial phrase', summaryEn: 'Identifying and placing pre-modifiers and post-modifiers accurately', isPublished: true },
  { id: 'eng2-ch-7', subjectId: 'english-2nd', bookId: 'book-hsc2-english-2nd', order: 7, titleBn: 'সেন্টেন্স কানেক্টরস (Connectors)', titleEn: 'Sentence Connectors', summaryBn: 'যৌক্তিক ধারাবাহিকতা, কারণ-ফলাফল, বৈপরীত্য ও উদাহরণসূচক সংযোজক শব্দ', summaryEn: 'Cohesive discourse markers for cause, contrast, sequence, and conclusion', isPublished: true },
  { id: 'eng2-ch-8', subjectId: 'english-2nd', bookId: 'book-hsc2-english-2nd', order: 8, titleBn: 'সমার্থক ও বিপরীতার্থক শব্দ (Synonyms & Antonyms)', titleEn: 'Synonyms & Antonyms', summaryBn: 'একই পদ (Parts of Speech) বজায় রেখে প্রাসঙ্গিক synonym ও antonym নির্ণয়', summaryEn: 'Context-matched synonym and antonym selection preserving part of speech', isPublished: true },
  { id: 'eng2-ch-9', subjectId: 'english-2nd', bookId: 'book-hsc2-english-2nd', order: 9, titleBn: 'বিরাম চিহ্ন (Punctuation & Capitalization)', titleEn: 'Punctuation & Capitalization', summaryBn: 'কমা, সেমিকোলন, কোলন, উদ্ধৃতি চিহ্ন, অ্যাপোস্ট্রফি ও বড় হাতের অক্ষর', summaryEn: 'Dialogue punctuation, sentence boundaries, and capitalization rules', isPublished: true },
  { id: 'eng2-ch-10', subjectId: 'english-2nd', bookId: 'book-hsc2-english-2nd', order: 10, titleBn: 'আনুষ্ঠানিক পত্র, আবেদন ও ইমেইল', titleEn: 'Formal Letter, Application & Email', summaryBn: 'অভিযোগপত্র, অধ্যক্ষ বরাবর আবেদন, চাকরির CV ও প্রাতিষ্ঠানিক ইমেইল', summaryEn: 'Standard HSC formal complaint letters, applications, and emails', isPublished: true },
  { id: 'eng2-ch-11', subjectId: 'english-2nd', bookId: 'book-hsc2-english-2nd', order: 11, titleBn: 'প্যারাগ্রাফ লিখন (Listing ও Cause-Effect)', titleEn: 'Paragraph Writing (200 Words)', summaryBn: 'বর্ণনামূলক, কারণ-ফলাফল ও তুলনামূলক প্যারাগ্রাফের কাঠামো', summaryEn: 'Listing, comparison-contrast, and cause-effect academic paragraphs', isPublished: true },
  { id: 'eng2-ch-12', subjectId: 'english-2nd', bookId: 'book-hsc2-english-2nd', order: 12, titleBn: 'প্রতিবেদন ও কম্পোজিশন (Composition & Report)', titleEn: 'Report & Essay Composition (250 Words)', summaryBn: 'সংবাদ প্রতিবেদন ও বিশ্লেষণধর্মী রচনা লেখার কৌশল ও নম্বর বণ্টন', summaryEn: 'Journalistic report layout and structured analytical essays', isPublished: true },

  // ---- Physics 2nd Paper (existing: phy2-ch-1, phy2-ch-3, phy2-ch-7) ----
  { id: 'phy2-ch-2', subjectId: 'physics-2nd', bookId: 'book-hsc2-physics-2nd', order: 2, titleBn: 'স্থির তড়িৎ (Electrostatics)', titleEn: 'Electrostatics', summaryBn: 'কুলম্বের সূত্র, তড়িৎ ক্ষেত্র, গাউসের সূত্র, তড়িৎ বিভব ও ধারক', summaryEn: 'Coulomb law, electric field, Gauss law, potential, and capacitors', isPublished: true },
  { id: 'phy2-ch-4', subjectId: 'physics-2nd', bookId: 'book-hsc2-physics-2nd', order: 4, titleBn: 'তড়িৎ প্রবাহের চৌম্বক ক্রিয়া ও চুম্বকত্ব', titleEn: 'Magnetic Effects of Current & Magnetism', summaryBn: 'বায়ো-স্যাভার্ট সূত্র, অ্যাম্পিয়ারের সূত্র, লরেঞ্জ বল ও ভূ-চুম্বকত্ব', summaryEn: 'Biot-Savart law, Ampere law, Lorentz force, and earth magnetism', isPublished: true },
  { id: 'phy2-ch-5', subjectId: 'physics-2nd', bookId: 'book-hsc2-physics-2nd', order: 5, titleBn: 'তাড়িতচৌম্বক আবেশ ও পরিবর্তী প্রবাহ', titleEn: 'Electromagnetic Induction & AC', summaryBn: 'ফ্যারাডে ও লেঞ্জের সূত্র, স্বকীয় ও পারস্পরিক আবেশ, ট্রান্সফরমার ও AC গড়মান', summaryEn: 'Faraday & Lenz laws, inductance, transformers, and RMS alternating current', isPublished: true },
  { id: 'phy2-ch-6', subjectId: 'physics-2nd', bookId: 'book-hsc2-physics-2nd', order: 6, titleBn: 'জ্যামিতিক আলোকবিজ্ঞান', titleEn: 'Geometrical Optics', summaryBn: 'প্রিজম, বিচ্যুতি, লেন্স প্রস্তুতকারকের সমীকরণ, অণুবীক্ষণ ও দূরবীক্ষণ যন্ত্র', summaryEn: 'Prisms, lens maker formula, microscopes, and astronomical telescopes', isPublished: true },
  { id: 'phy2-ch-8', subjectId: 'physics-2nd', bookId: 'book-hsc2-physics-2nd', order: 8, titleBn: 'আধুনিক পদার্থবিজ্ঞানের সূচনা', titleEn: 'Introduction to Modern Physics', summaryBn: 'বিশেষ আপেক্ষিকতা, কাল দীর্ঘায়ন, আলোক-তড়িৎ ক্রিয়া, কম্পটন ক্রিয়া ও ডি ব্রগলি', summaryEn: 'Special relativity, photoelectric effect, Compton effect, and de Broglie waves', isPublished: true },
  { id: 'phy2-ch-9', subjectId: 'physics-2nd', bookId: 'book-hsc2-physics-2nd', order: 9, titleBn: 'পরমাণুর মডেল ও নিউক্লিয়ার পদার্থবিজ্ঞান', titleEn: 'Atomic Models & Nuclear Physics', summaryBn: 'বোর মডেল, হাইড্রোজেন বর্ণালি, তেজস্ক্রিয় ক্ষয়, অর্ধায়ু, ফিশন ও ফিউশন', summaryEn: 'Bohr atom, hydrogen spectra, half-life, fission, and fusion energy', isPublished: true },
  { id: 'phy2-ch-10', subjectId: 'physics-2nd', bookId: 'book-hsc2-physics-2nd', order: 10, titleBn: 'সেমিকন্ডাক্টর ও ইলেকট্রনিক্স', titleEn: 'Semiconductors & Electronics', summaryBn: 'p-n জাংশন ডায়োড, রেক্টিফায়ার, ট্রানজিস্টর, লজিক গেইট ও সংখ্যা পদ্ধতি', summaryEn: 'Diodes, rectifiers, transistors, amplification, and basic logic gates', isPublished: true },
  { id: 'phy2-ch-11', subjectId: 'physics-2nd', bookId: 'book-hsc2-physics-2nd', order: 11, titleBn: 'জ্যোতির্বিজ্ঞান (Astronomy)', titleEn: 'Astronomy', summaryBn: 'নক্ষত্রের জীবনচক্র, ব্লাকহোল, হাবলের সূত্র, ছায়াপথ ও মহাবিশ্বের প্রসারণ', summaryEn: 'Stellar evolution, black holes, Hubble law, galaxies, and cosmic expansion', isPublished: true },

  // ---- Chemistry 2nd Paper (existing: chem2-ch-1, chem2-ch-2) ----
  { id: 'chem2-ch-3', subjectId: 'chemistry-2nd', bookId: 'book-hsc2-chemistry-2nd', order: 3, titleBn: 'পরিমাণগত রসায়ন (Quantitative Chemistry)', titleEn: 'Quantitative Chemistry', summaryBn: 'মোলারিটি, টাইট্রেশন, জারণ-বিজারণ সমতা, আয়োডোমিতি ও বিয়ার-ল্যাম্বার্ট সূত্র', summaryEn: 'Molarity, titration, redox balancing, iodometry, and Beer-Lambert law', isPublished: true },
  { id: 'chem2-ch-4', subjectId: 'chemistry-2nd', bookId: 'book-hsc2-chemistry-2nd', order: 4, titleBn: 'তড়িৎ রসায়ন (Electrochemistry)', titleEn: 'Electrochemistry', summaryBn: 'ফ্যারাডের সূত্র, তড়িৎদ্বার বিভব, নার্নস্ট সমীকরণ, গ্যালভানিক কোষ ও ফুয়েল সেল', summaryEn: 'Faraday electrolysis laws, electrode potential, Nernst equation, and cells', isPublished: true },
  { id: 'chem2-ch-5', subjectId: 'chemistry-2nd', bookId: 'book-hsc2-chemistry-2nd', order: 5, titleBn: 'অর্থনৈতিক রসায়ন (Economic Chemistry)', titleEn: 'Economic Chemistry', summaryBn: 'সিমেন্ট, কাঁচ, সিরামিক, কাগজ শিল্প, ইউরিয়া, চামড়া ট্যানিং ও ন্যানো-কণা', summaryEn: 'Industrial chemistry: cement, glass, pulp, urea, leather, and nanoparticles', isPublished: true },

  // ---- Biology 2nd Paper / Zoology (existing: bio2-ch-4) ----
  { id: 'bio2-ch-1', subjectId: 'biology-2nd', bookId: 'book-hsc2-biology-2nd', order: 1, titleBn: 'প্রাণীর বিভিন্নতা ও শ্রেণিবিন্যাস', titleEn: 'Animal Diversity & Classification', summaryBn: 'প্রতিসাম্যতা, সিলোম, নন-কর্ডেট ও কর্ডেট পর্বের শনাক্তকারী বৈশিষ্ট্য', summaryEn: 'Symmetry, coelom, major non-chordate phyla, and chordate classes', isPublished: true },
  { id: 'bio2-ch-2', subjectId: 'biology-2nd', bookId: 'book-hsc2-biology-2nd', order: 2, titleBn: 'প্রাণীর পরিচিতি (হাইড্রা, ঘাসফড়িং ও রুই মাছ)', titleEn: 'Animal Study: Hydra, Grasshopper & Rohu', summaryBn: 'হাইড্রার নিডোসাইট, ঘাসফড়িংয়ের রূপান্তর ও রুই মাছের রক্তসংবহন ও পটকা', summaryEn: 'Comparative anatomy of Hydra, Grasshopper, and Labeo rohita', isPublished: true },
  { id: 'bio2-ch-3', subjectId: 'biology-2nd', bookId: 'book-hsc2-biology-2nd', order: 3, titleBn: 'মানব শারীরতত্ত্ব: পরিপাক ও শোষণ', titleEn: 'Human Physiology: Digestion & Absorption', summaryBn: 'মুখগহ্বর, পাকস্থলী ও অন্ত্রের এনজাইম, যকৃতের কাজ ও BMI', summaryEn: 'Enzymatic digestion, absorption pathways, liver functions, and BMI', isPublished: true },
  { id: 'bio2-ch-5', subjectId: 'biology-2nd', bookId: 'book-hsc2-biology-2nd', order: 5, titleBn: 'মানব শারীরতত্ত্ব: শ্বসন ও শ্বাসক্রিয়া', titleEn: 'Human Physiology: Breathing & Respiration', summaryBn: 'ফুসফুসের গঠন, অ্যালভিওলাস, O₂ ও CO₂ পরিবহন এবং ধূমপানের ক্ষতি', summaryEn: 'Lung mechanics, gas exchange, hemoglobin transport, and respiratory disorders', isPublished: true },
  { id: 'bio2-ch-6', subjectId: 'biology-2nd', bookId: 'book-hsc2-biology-2nd', order: 6, titleBn: 'মানব শারীরতত্ত্ব: বর্জ্য ও নিষ্কাশন', titleEn: 'Human Physiology: Wastes & Excretion', summaryBn: 'বৃক্ক, নেফ্রনের গঠন, মূত্র তৈরির ধাপ, অসমোরেগুলেশন ও ডায়ালাইসিস', summaryEn: 'Nephron ultrastructure, urine formation, osmoregulation, and dialysis', isPublished: true },
  { id: 'bio2-ch-7', subjectId: 'biology-2nd', bookId: 'book-hsc2-biology-2nd', order: 7, titleBn: 'মানব শারীরতত্ত্ব: চলন ও অঙ্গচালনা', titleEn: 'Human Physiology: Locomotion & Movement', summaryBn: 'অক্ষীয় ও উপাঙ্গীয় কঙ্কাল, পেশি সংকোচন, লিভার তন্ত্র ও অস্থিভঙ্গ', summaryEn: 'Skeletal system, muscle types, lever mechanics, and bone injuries', isPublished: true },
  { id: 'bio2-ch-8', subjectId: 'biology-2nd', bookId: 'book-hsc2-biology-2nd', order: 8, titleBn: 'মানব শারীরতত্ত্ব: সমন্বয় ও নিয়ন্ত্রণ', titleEn: 'Human Physiology: Coordination & Control', summaryBn: 'মস্তিষ্ক, নিউরন, করোটিক স্নায়ু, চোখ, কান এবং অন্তঃক্ষরা গ্রন্থির হরমোন', summaryEn: 'Brain regions, cranial nerves, eye/ear physiology, and endocrine glands', isPublished: true },
  { id: 'bio2-ch-9', subjectId: 'biology-2nd', bookId: 'book-hsc2-biology-2nd', order: 9, titleBn: 'মানব জীবনের ধারাবাহিকতা', titleEn: 'Continuation of Human Life', summaryBn: 'পুং ও স্ত্রী জননতন্ত্র, গ্যামেটোজেনেসিস, নিষেক, ভ্রূণীয় বিকাশ ও IVF', summaryEn: 'Gametogenesis, menstrual cycle, fertilization, embryonic layers, and IVF', isPublished: true },
  { id: 'bio2-ch-10', subjectId: 'biology-2nd', bookId: 'book-hsc2-biology-2nd', order: 10, titleBn: 'মানবদেহের প্রতিরক্ষা (ইমিউনিটি)', titleEn: 'Human Defense System (Immunity)', summaryBn: 'সহজাত ও অর্জিত প্রতিরক্ষা, অ্যান্টিবডির গঠন, স্মৃতিকোষ ও টিকাদান', summaryEn: 'Innate/adaptive immunity, antibodies, memory cells, and vaccination', isPublished: true },
  { id: 'bio2-ch-11', subjectId: 'biology-2nd', bookId: 'book-hsc2-biology-2nd', order: 11, titleBn: 'জিনতত্ত্ব ও বিবর্তন', titleEn: 'Genetics & Evolution', summaryBn: 'মেন্ডেলের সূত্র, এপিস্ট্যাসিস, ABO ব্লাড গ্রুপ, লিঙ্গ নির্ধারণ ও ডারউইনবাদ', summaryEn: 'Mendelian ratios, epistasis, sex-linked traits, and evolutionary evidence', isPublished: true },
  { id: 'bio2-ch-12', subjectId: 'biology-2nd', bookId: 'book-hsc2-biology-2nd', order: 12, titleBn: 'প্রাণীর আচরণ', titleEn: 'Animal Behaviour', summaryBn: 'সহজাত ও শিখন আচরণ, ট্যাক্সিস, রিফ্লেক্স, প্যাভলভের তত্ত্ব ও মৌমাছির নৃত্য', summaryEn: 'Innate vs learned behavior, taxis, conditioning, and bee waggle dance', isPublished: true },

  // ---- Higher Mathematics 2nd Paper (existing: math2-ch-3) ----
  { id: 'math2-ch-1', subjectId: 'higher-math-2nd', bookId: 'book-hsc2-higher-math-2nd', order: 1, titleBn: 'বাস্তব সংখ্যা ও অসমতা', titleEn: 'Real Numbers & Inequalities', summaryBn: 'পরমমান, অসমতার সমাধান, ঊর্ধ্বসীমা ও নিম্নসীমা', summaryEn: 'Absolute value inequalities, supremum, and infimum', isPublished: true },
  { id: 'math2-ch-2', subjectId: 'higher-math-2nd', bookId: 'book-hsc2-higher-math-2nd', order: 2, titleBn: 'যোগাশ্রয়ী প্রোগ্রাম (Linear Programming)', titleEn: 'Linear Programming', summaryBn: 'সীমাবদ্ধতার অসমতা, সমাধানযোগ্য অঞ্চল ও অভীষ্ট ফাংশনের চরম মান', summaryEn: 'Feasible regions, constraints, and objective function optimization', isPublished: true },
  { id: 'math2-ch-4', subjectId: 'higher-math-2nd', bookId: 'book-hsc2-higher-math-2nd', order: 4, titleBn: 'বহুপদী ও বহুপদী সমীকরণ', titleEn: 'Polynomials & Polynomial Equations', summaryBn: 'দ্বিঘাত ও ত্রিঘাত সমীকরণের মূল-সহগ সম্পর্ক, পৃথায়ক ও সাধারণ মূল', summaryEn: 'Roots-coefficients relations, discriminants, and common roots', isPublished: true },
  { id: 'math2-ch-5', subjectId: 'higher-math-2nd', bookId: 'book-hsc2-higher-math-2nd', order: 5, titleBn: 'দ্বিপদী বিস্তৃতি (Binomial Expansion)', titleEn: 'Binomial Expansion', summaryBn: 'প্যাসকেলের ত্রিভুজ, সাধারণ পদ, মধ্যপদ ও ভগ্নাংশ/ঋণাত্মক সূচকের বিস্তৃতি', summaryEn: 'General term, middle term, and negative/fractional index expansions', isPublished: true },
  { id: 'math2-ch-6', subjectId: 'higher-math-2nd', bookId: 'book-hsc2-higher-math-2nd', order: 6, titleBn: 'কনিক (পরাবৃত্ত, উপবৃত্ত ও অধিবৃত্ত)', titleEn: 'Conic Sections', summaryBn: 'উৎকেন্দ্রিকতা, উপকেন্দ্র, নিয়ামক, অসীমতট ও কনিকের প্রমিত সমীকরণ', summaryEn: 'Parabola, ellipse, hyperbola, eccentricity, foci, and asymptotes', isPublished: true },
  { id: 'math2-ch-7', subjectId: 'higher-math-2nd', bookId: 'book-hsc2-higher-math-2nd', order: 7, titleBn: 'বিপরীত ত্রিকোণমিতিক ফাংশন ও সমীকরণ', titleEn: 'Inverse Trigonometric Functions & Equations', summaryBn: 'মুখ্য মান, sin⁻¹/cos⁻¹/tan⁻¹ অভেদ ও সাধারণ সমাধান', summaryEn: 'Principal values, inverse identities, and general solutions', isPublished: true },
  { id: 'math2-ch-8', subjectId: 'higher-math-2nd', bookId: 'book-hsc2-higher-math-2nd', order: 8, titleBn: 'স্থিতিবিদ্যা (Statics)', titleEn: 'Statics', summaryBn: 'বলের সামন্তরিক সূত্র, লামির উপপাদ্য, সমান্তরাল বল ও জড়তার সাম্য', summaryEn: 'Force composition, Lami theorem, parallel forces, and equilibrium', isPublished: true },
  { id: 'math2-ch-9', subjectId: 'higher-math-2nd', bookId: 'book-hsc2-higher-math-2nd', order: 9, titleBn: 'সমতলে বস্তুকণার গতি', titleEn: 'Motion of a Particle in a Plane', summaryBn: 'সুষম ত্বরণে সরলরৈখিক গতি, আপেক্ষিক বেগ ও প্রাসের গতিপথ', summaryEn: 'Rectilinear acceleration, relative velocity, and projectile motion', isPublished: true },
  { id: 'math2-ch-10', subjectId: 'higher-math-2nd', bookId: 'book-hsc2-higher-math-2nd', order: 10, titleBn: 'বিস্তার পরিমাপ ও সম্ভাবনা', titleEn: 'Measures of Dispersion & Probability', summaryBn: 'গড় ব্যবধান, পরিমিত ব্যবধান, ভেদাঙ্ক, বর্জনশীল/স্বাধীন ঘটনা ও শর্তাধীন সম্ভাবনা', summaryEn: 'Standard deviation, variance, and classical/conditional probability', isPublished: true },

  // ---- Accounting 2nd Paper (existing: acc2-ch-4) ----
  { id: 'acc2-ch-1', subjectId: 'accounting-2nd', bookId: 'book-hsc2-accounting-2nd', order: 1, titleBn: 'অব্যবসায়ী প্রতিষ্ঠানের হিসাব', titleEn: 'Accounts of Non-Trading Concerns', summaryBn: 'প্রাপ্তি ও প্রদান হিসাব, আয়-ব্যয় হিসাব ও মূলধন তহবিল নির্ণয়', summaryEn: 'Receipts & payments, income & expenditure, and capital fund', isPublished: true },
  { id: 'acc2-ch-2', subjectId: 'accounting-2nd', bookId: 'book-hsc2-accounting-2nd', order: 2, titleBn: 'অংশীদারি ব্যবসায়ের হিসাব', titleEn: 'Partnership Accounts', summaryBn: 'লাভ-লোকসান আবণ্টন হিসাব, মূলধন হিসাব, উত্তোলনের সুদ ও সুনাম', summaryEn: 'Profit appropriation, capital accounts, interest on drawings, and goodwill', isPublished: true },
  { id: 'acc2-ch-3', subjectId: 'accounting-2nd', bookId: 'book-hsc2-accounting-2nd', order: 3, titleBn: 'নগদ প্রবাহ বিবরণী (Cash Flow Statement)', titleEn: 'Cash Flow Statement', summaryBn: 'পরিচালন, বিনিয়োগ ও অর্থায়ন কার্যক্রমের নগদ প্রবাহ বিশ্লেষণ', summaryEn: 'Operating, investing, and financing cash flows (IAS 7)', isPublished: true },
  { id: 'acc2-ch-5', subjectId: 'accounting-2nd', bookId: 'book-hsc2-accounting-2nd', order: 5, titleBn: 'যৌথ মূলধনী কোম্পানির আর্থিক বিবরণী', titleEn: 'Financial Statements of Joint Stock Companies', summaryBn: 'বিশদ আয় বিবরণী, রক্ষিত আয় বিবরণী ও আর্থিক অবস্থার বিবরণী', summaryEn: 'Income statement, retained earnings, and balance sheet preparation', isPublished: true },
  { id: 'acc2-ch-6', subjectId: 'accounting-2nd', bookId: 'book-hsc2-accounting-2nd', order: 6, titleBn: 'আর্থিক বিবরণী বিশ্লেষণ (অনুপাত বিশ্লেষণ)', titleEn: 'Financial Statement Analysis (Ratios)', summaryBn: 'তারল্য, সচ্ছলতা, মুনাফা অর্জন ও কার্যকারিতা অনুপাত নির্ণয়', summaryEn: 'Current, quick, debt-equity, gross margin, and ROI ratios', isPublished: true },
  { id: 'acc2-ch-7', subjectId: 'accounting-2nd', bookId: 'book-hsc2-accounting-2nd', order: 7, titleBn: 'উৎপাদন ব্যয় হিসাব (Cost Accounting)', titleEn: 'Cost Accounting', summaryBn: 'ব্যয় বিবরণী, বেতন ও মজুরি বিবরণী, মুখ্য ব্যয় ও উৎপাদন ব্যয়', summaryEn: 'Cost sheets, prime cost, factory overhead, and payroll statements', isPublished: true },
  { id: 'acc2-ch-8', subjectId: 'accounting-2nd', bookId: 'book-hsc2-accounting-2nd', order: 8, titleBn: 'মজুদ পণ্যের হিসাবরক্ষণ পদ্ধতি', titleEn: 'Inventory Valuation Methods', summaryBn: 'FIFO, LIFO ও ভারযুক্ত গড় পদ্ধতিতে মাল খতিয়ান প্রস্তুত', summaryEn: 'Store ledger valuation under FIFO, LIFO, and weighted average', isPublished: true },
  { id: 'acc2-ch-9', subjectId: 'accounting-2nd', bookId: 'book-hsc2-accounting-2nd', order: 9, titleBn: 'ব্যয় ও ব্যয়ের শ্রেণিবিভাগ', titleEn: 'Cost & Classification of Costs', summaryBn: 'স্থায়ী, পরিবর্তনশীল ও আধা-পরিবর্তনশীল ব্যয় এবং সমচ্ছেদ বিন্দু', summaryEn: 'Fixed vs variable costs and break-even point analysis', isPublished: true },
  { id: 'acc2-ch-10', subjectId: 'accounting-2nd', bookId: 'book-hsc2-accounting-2nd', order: 10, titleBn: 'ব্যবস্থাপনা হিসাববিজ্ঞান পরিচিতি', titleEn: 'Introduction to Management Accounting', summaryBn: 'দত্তাংশ প্রান্ত, নিরাপত্তা প্রান্ত ও স্বল্পমেয়াদি সিদ্ধান্ত গ্রহণ', summaryEn: 'Contribution margin, margin of safety, and CVP decisions', isPublished: true },

  // ---- Business Organization & Management 2nd Paper (existing: bus2-ch-1) ----
  { id: 'bus2-ch-2', subjectId: 'business-org-2nd', bookId: 'book-hsc2-business-org-2nd', order: 2, titleBn: 'ব্যবস্থাপনার নীতি (হেনরি ফেয়লের ১৪ নীতি)', titleEn: 'Principles of Management', summaryBn: 'বৈজ্ঞানিক ব্যবস্থাপনা (এফ ডব্লিউ টেইলর) ও প্রশাসনিক ১৪টি নীতিমালা', summaryEn: 'Taylor scientific management and Fayol 14 principles', isPublished: true },
  { id: 'bus2-ch-3', subjectId: 'business-org-2nd', bookId: 'book-hsc2-business-org-2nd', order: 3, titleBn: 'পরিকল্পনা (Planning)', titleEn: 'Planning', summaryBn: 'লক্ষ্য, নীতি, বাজেট, কৌশল ও উত্তম পরিকল্পনার বৈশিষ্ট্য', summaryEn: 'Types, steps, and effectiveness of organizational planning', isPublished: true },
  { id: 'bus2-ch-4', subjectId: 'business-org-2nd', bookId: 'book-hsc2-business-org-2nd', order: 4, titleBn: 'সংগঠিতকরণ (Organizing)', titleEn: 'Organizing', summaryBn: 'সরলরৈখিক, কার্যভিত্তিক ও কমিটি সংগঠন এবং ক্ষমতা অর্পণ', summaryEn: 'Line, functional, matrix structures, and delegation of authority', isPublished: true },
  { id: 'bus2-ch-5', subjectId: 'business-org-2nd', bookId: 'book-hsc2-business-org-2nd', order: 5, titleBn: 'কর্মীসংস্থান (Staffing)', titleEn: 'Staffing', summaryBn: 'কর্মী সংগ্রহ, নির্বাচন, প্রশিক্ষণ, পদোন্নতি ও কার্যমূল্যায়ন', summaryEn: 'Recruitment, selection, training methods, and promotion criteria', isPublished: true },
  { id: 'bus2-ch-6', subjectId: 'business-org-2nd', bookId: 'book-hsc2-business-org-2nd', order: 6, titleBn: 'নেতৃত্ব (Leadership)', titleEn: 'Leadership', summaryBn: 'স্বৈরতান্ত্রিক, গণতান্ত্রিক ও লাগামহীন নেতৃত্ব এবং আদর্শ নেতার গুণাবলি', summaryEn: 'Leadership styles and effective team guidance traits', isPublished: true },
  { id: 'bus2-ch-7', subjectId: 'business-org-2nd', bookId: 'book-hsc2-business-org-2nd', order: 7, titleBn: 'প্রেষণা (Motivation)', titleEn: 'Motivation', summaryBn: 'মাসলোর চাহিদা সোপান, হার্জবার্গের দ্বি-উপাদান ও আর্থিক/অনার্থিক প্রেষণা', summaryEn: 'Maslow hierarchy, Herzberg two-factor theory, and incentives', isPublished: true },
  { id: 'bus2-ch-8', subjectId: 'business-org-2nd', bookId: 'book-hsc2-business-org-2nd', order: 8, titleBn: 'যোগাযোগ (Communication)', titleEn: 'Communication', summaryBn: 'যোগাযোগ প্রক্রিয়া, ঊর্ধ্বগামী/নিম্নগামী/আনুভূমিক যোগাযোগ ও প্রতিবন্ধকতা', summaryEn: 'Organizational communication channels and barrier removal', isPublished: true },
  { id: 'bus2-ch-9', subjectId: 'business-org-2nd', bookId: 'book-hsc2-business-org-2nd', order: 9, titleBn: 'সমন্বয়সাধন (Coordination)', titleEn: 'Coordination', summaryBn: 'সমন্বয়ের নীতি, গুরুত্ব ও আন্তঃবিভাগীয় ঐক্য নিশ্চিতকরণ', summaryEn: 'Principles and methods of effective coordination', isPublished: true },
  { id: 'bus2-ch-10', subjectId: 'business-org-2nd', bookId: 'book-hsc2-business-org-2nd', order: 10, titleBn: 'নিয়ন্ত্রণ (Controlling)', titleEn: 'Controlling', summaryBn: 'আদর্শমান নির্ধারণ, বিচ্যুতি বিশ্লেষণ, বাজেটীয় নিয়ন্ত্রণ ও PERT', summaryEn: 'Control process, variance analysis, and corrective actions', isPublished: true },

  // ---- Finance, Banking & Insurance 2nd Paper (existing: fin2-ch-2) ----
  { id: 'fin2-ch-1', subjectId: 'finance-2nd', bookId: 'book-hsc2-finance-2nd', order: 1, titleBn: 'ব্যাংক ব্যবস্থার প্রাথমিক ধারণা', titleEn: 'Introduction to Banking System', summaryBn: 'ব্যাংকের উৎপত্তি, শ্রেণিবিন্যাস, কার্যাবলি ও ব্যাংকিং নীতি', summaryEn: 'Origin, classification, and core principles of banking', isPublished: true },
  { id: 'fin2-ch-3', subjectId: 'finance-2nd', bookId: 'book-hsc2-finance-2nd', order: 3, titleBn: 'বাণিজ্যিক ব্যাংক (Commercial Bank)', titleEn: 'Commercial Bank', summaryBn: 'আমানত গ্রহণ, ঋণদান, ঋণ আমানত সৃষ্টি ও তারল্য-মুনাফা নীতি', summaryEn: 'Deposit mobilization, credit creation, and liquidity management', isPublished: true },
  { id: 'fin2-ch-4', subjectId: 'finance-2nd', bookId: 'book-hsc2-finance-2nd', order: 4, titleBn: 'ব্যাংক হিসাব (Bank Accounts)', titleEn: 'Types of Bank Accounts', summaryBn: 'চলতি, সঞ্চয়ী ও স্থায়ী হিসাব খোলার নিয়ম ও বৈশিষ্ট্য', summaryEn: 'Current, savings, and fixed deposit accounts comparison', isPublished: true },
  { id: 'fin2-ch-5', subjectId: 'finance-2nd', bookId: 'book-hsc2-finance-2nd', order: 5, titleBn: 'হস্তান্তরযোগ্য ঋণের দলিল', titleEn: 'Negotiable Instruments', summaryBn: 'চেক, বিনিময় বিল, প্রতিশ্রুতিপত্র ও চেকের দাগকাটা', summaryEn: 'Cheques, bills of exchange, promissory notes, and crossing', isPublished: true },
  { id: 'fin2-ch-6', subjectId: 'finance-2nd', bookId: 'book-hsc2-finance-2nd', order: 6, titleBn: 'চেক, বিনিময় বিল ও প্রমিসরি নোটের প্রত্যাখ্যান', titleEn: 'Dishonor & Endorsement', summaryBn: 'অনুমোদন (Endorsement) এবং চেক ডিজঅনার হওয়ার কারণ ও প্রতিকার', summaryEn: 'Rules of endorsement and legal remedies for dishonored cheques', isPublished: true },
  { id: 'fin2-ch-7', subjectId: 'finance-2nd', bookId: 'book-hsc2-finance-2nd', order: 7, titleBn: 'ইলেকট্রনিক ও আধুনিক ব্যাংকিং', titleEn: 'Electronic & Modern Banking', summaryBn: 'ATM, ডেবিট/ক্রেডিট কার্ড, RTGS, BEFTN, মোবাইল ও অনলাইন ব্যাংকিং', summaryEn: 'Digital payment rails, cards, e-banking, and cybersecurity', isPublished: true },
  { id: 'fin2-ch-8', subjectId: 'finance-2nd', bookId: 'book-hsc2-finance-2nd', order: 8, titleBn: 'বৈদেশিক বিনিময় ও বৈদেশিক বাণিজ্য', titleEn: 'Foreign Exchange & Trade', summaryBn: 'প্রত্যয়পত্র (L/C), বিনিময় হার ও আন্তর্জাতিক লেনদেন', summaryEn: 'Letters of credit, exchange rates, and trade settlement', isPublished: true },
  { id: 'fin2-ch-9', subjectId: 'finance-2nd', bookId: 'book-hsc2-finance-2nd', order: 9, titleBn: 'বিমা সম্পর্কে মৌলিক ধারণা', titleEn: 'Fundamentals of Insurance', summaryBn: 'বিমাযোগ্য স্বার্থ, চরম সদ্বিশ্বাস, ক্ষতিপূরণ ও স্থলাভিষিক্তকরণ নীতি', summaryEn: 'Principles of indemnity, utmost good faith, and insurable interest', isPublished: true },
  { id: 'fin2-ch-10', subjectId: 'finance-2nd', bookId: 'book-hsc2-finance-2nd', order: 10, titleBn: 'জীবন বিমা, অগ্নি ও নৌ-বিমা', titleEn: 'Life, Fire & Marine Insurance', summaryBn: 'আজীবন/মেয়াদি জীবন বিমা, সমর্পণ মূল্য ও নৌ-বিমার প্রকারভেদ', summaryEn: 'Life policies, surrender value, fire, and marine perils', isPublished: true },

  // ---- Production Management & Marketing 2nd Paper (existing: pm2-ch-1) ----
  { id: 'pm2-ch-2', subjectId: 'production-mgmt-2nd', bookId: 'book-hsc2-production-mgmt-2nd', order: 2, titleBn: 'বিপণন পরিবেশ (Marketing Environment)', titleEn: 'Marketing Environment', summaryBn: 'ব্যষ্টিক ও সামষ্টিক বিপণন পরিবেশের উপাদান ও প্রভাব', summaryEn: 'Micro and macro environmental forces in marketing', isPublished: true },
  { id: 'pm2-ch-3', subjectId: 'production-mgmt-2nd', bookId: 'book-hsc2-production-mgmt-2nd', order: 3, titleBn: 'বিপণন কার্যাবলি', titleEn: 'Functions of Marketing', summaryBn: 'ক্রয়-বিক্রয়, পরিবহন, গুদামজাতকরণ, প্রমিতকরণ ও পর্যায়িতকরণ', summaryEn: 'Exchange, physical distribution, grading, and standardization', isPublished: true },
  { id: 'pm2-ch-4', subjectId: 'production-mgmt-2nd', bookId: 'book-hsc2-production-mgmt-2nd', order: 4, titleBn: 'বাজার বিভক্তিকরণ ও বিপণন মিশ্রণ', titleEn: 'Market Segmentation & Marketing Mix', summaryBn: 'ভৌগোলিক/মনস্তাত্ত্বিক বিভক্তি এবং 4P (পণ্য, মূল্য, স্থান, প্রসার)', summaryEn: 'STP strategy and the 4Ps of marketing mix', isPublished: true },
  { id: 'pm2-ch-5', subjectId: 'production-mgmt-2nd', bookId: 'book-hsc2-production-mgmt-2nd', order: 5, titleBn: 'পণ্য ও পণ্যের মূল্য নির্ধারণ', titleEn: 'Product & Pricing Strategies', summaryBn: 'পণ্যের জীবনচক্র (PLC), ব্র্যান্ডিং, মোড়কীকরণ ও মূল্য নির্ধারণ কৌশল', summaryEn: 'Product life cycle, branding, packaging, and pricing models', isPublished: true },
  { id: 'pm2-ch-6', subjectId: 'production-mgmt-2nd', bookId: 'book-hsc2-production-mgmt-2nd', order: 6, titleBn: 'পণ্য বণ্টন প্রণালি', titleEn: 'Channels of Distribution', summaryBn: 'প্রত্যক্ষ ও পরোক্ষ বণ্টন, পাইকারি ও খুচরা ব্যবসায়ীর ভূমিকা', summaryEn: 'Direct vs indirect channels, wholesalers, and retailers', isPublished: true },
  { id: 'pm2-ch-7', subjectId: 'production-mgmt-2nd', bookId: 'book-hsc2-production-mgmt-2nd', order: 7, titleBn: 'পাইকারি ও খুচরা ব্যবসায়', titleEn: 'Wholesaling & Retailing', summaryBn: 'বিভাগীয় বিপণি, চেইন শপ, সুপার শপ ও ই-কমার্স', summaryEn: 'Modern retail formats and supply chain functions', isPublished: true },
  { id: 'pm2-ch-8', subjectId: 'production-mgmt-2nd', bookId: 'book-hsc2-production-mgmt-2nd', order: 8, titleBn: 'বিক্রয় প্রসার ও বিজ্ঞাপন', titleEn: 'Sales Promotion & Advertising', summaryBn: 'বিজ্ঞাপনের মাধ্যম, ব্যক্তিক বিক্রয়, জনসংযোগ ও প্রচারণা', summaryEn: 'Promotion mix, advertising media, and public relations', isPublished: true },
  { id: 'pm2-ch-9', subjectId: 'production-mgmt-2nd', bookId: 'book-hsc2-production-mgmt-2nd', order: 9, titleBn: 'ব্যক্তিক বিক্রয় ও বিক্রয়িকতা', titleEn: 'Personal Selling & Salesmanship', summaryBn: 'আদর্শ বিক্রয়কর্মীর গুণাবলি ও বিক্রয় প্রক্রিয়ার ধাপসমূহ', summaryEn: 'Personal selling process and customer relationship traits', isPublished: true },
  { id: 'pm2-ch-10', subjectId: 'production-mgmt-2nd', bookId: 'book-hsc2-production-mgmt-2nd', order: 10, titleBn: 'বিপণনে সমসাময়িক বিষয়াবলি', titleEn: 'Contemporary Issues in Marketing', summaryBn: 'ডিজিটাল বিপণন, সবুজ বিপণন, সামাজিক দায়বদ্ধতা ও ভোক্তা অধিকার', summaryEn: 'Digital/green marketing, CSR, and consumer protection', isPublished: true },

  // ---- Economics 2nd Paper (existing: eco2-ch-1) ----
  { id: 'eco2-ch-2', subjectId: 'economics-2nd', bookId: 'book-hsc2-economics-2nd', order: 2, titleBn: 'বাংলাদেশের কৃষি', titleEn: 'Agriculture of Bangladesh', summaryBn: 'কৃষি খাতের গুরুত্ব, কৃষি ঋণ, বিপণন ও জলবায়ু পরিবর্তনের প্রভাব', summaryEn: 'Role of agriculture, agricultural credit, and modernization', isPublished: true },
  { id: 'eco2-ch-3', subjectId: 'economics-2nd', bookId: 'book-hsc2-economics-2nd', order: 3, titleBn: 'বাংলাদেশের শিল্প', titleEn: 'Industries of Bangladesh', summaryBn: 'পোশাক শিল্প (RMG), ক্ষুদ্র ও কুটির শিল্প, রপ্তানি প্রক্রিয়াকরণ অঞ্চল (EPZ)', summaryEn: 'RMG sector, SMEs, EPZs, and industrial policy', isPublished: true },
  { id: 'eco2-ch-4', subjectId: 'economics-2nd', bookId: 'book-hsc2-economics-2nd', order: 4, titleBn: 'জনসংখ্যা, মানবসম্পদ ও আত্মকর্মসংস্থান', titleEn: 'Population, Human Resources & Employment', summaryBn: 'জনমিতিক লভ্যাংশ, ম্যালথাস ও কাম্য জনসংখ্যা তত্ত্ব ও মানবসম্পদ উন্নয়ন', summaryEn: 'Demographic dividend, Malthusian theory, and human capital', isPublished: true },
  { id: 'eco2-ch-5', subjectId: 'economics-2nd', bookId: 'book-hsc2-economics-2nd', order: 5, titleBn: 'খাদ্য নিরাপত্তা', titleEn: 'Food Security', summaryBn: 'খাদ্য প্রাপ্যতা, ক্রয়ক্ষমতা, পুষ্টি ও সরকারি খাদ্য ব্যবস্থাপনা', summaryEn: 'Availability, accessibility, utilization, and food policy', isPublished: true },
  { id: 'eco2-ch-6', subjectId: 'economics-2nd', bookId: 'book-hsc2-economics-2nd', order: 6, titleBn: 'অর্থায়ন (Public & Private Finance)', titleEn: 'Finance in Bangladesh', summaryBn: 'কৃষি ও শিল্প অর্থায়ন, ক্ষুদ্রঋণ ও পুঁজিবাজার', summaryEn: 'Credit institutions, microfinance, and capital market role', isPublished: true },
  { id: 'eco2-ch-7', subjectId: 'economics-2nd', bookId: 'book-hsc2-economics-2nd', order: 7, titleBn: 'মুদ্রাস্ফীতি (Inflation)', titleEn: 'Inflation', summaryBn: 'চাহিদা-তাড়িত ও ব্যয়-তাড়িত মুদ্রাস্ফীতি, পরিমাপ ও নিয়ন্ত্রণ ব্যবস্থা', summaryEn: 'Demand-pull vs cost-push inflation, CPI, and monetary tools', isPublished: true },
  { id: 'eco2-ch-8', subjectId: 'economics-2nd', bookId: 'book-hsc2-economics-2nd', order: 8, titleBn: 'আন্তর্জাতিক বাণিজ্য', titleEn: 'International Trade', summaryBn: 'আমদানি-রপ্তানি, বাণিজ্য ভারসাম্য ও লেনদেন ভারসাম্য', summaryEn: 'Balance of trade vs balance of payments and remittances', isPublished: true },
  { id: 'eco2-ch-9', subjectId: 'economics-2nd', bookId: 'book-hsc2-economics-2nd', order: 9, titleBn: 'সরকারি অর্থব্যবস্থা', titleEn: 'Public Finance', summaryBn: 'প্রত্যক্ষ ও পরোক্ষ কর, রাজস্ব ও উন্নয়ন বাজেট এবং সরকারি ঋণ', summaryEn: 'Direct/indirect taxes, fiscal budget, and deficit financing', isPublished: true },
  { id: 'eco2-ch-10', subjectId: 'economics-2nd', bookId: 'book-hsc2-economics-2nd', order: 10, titleBn: 'উন্নয়ন পরিকল্পনা', titleEn: 'Development Planning', summaryBn: 'পঞ্চবার্ষিক পরিকল্পনা, SDG লক্ষ্যমাত্রা ও টেকসই উন্নয়ন', summaryEn: 'Five-year plans, SDGs, and inclusive growth', isPublished: true },

  // ---- Civics & Good Governance 2nd Paper (existing: civ2-ch-2) ----
  { id: 'civ2-ch-1', subjectId: 'civics-2nd', bookId: 'book-hsc2-civics-2nd', order: 1, titleBn: 'ব্রিটিশ ভারতে প্রতিনিধিত্বশীল সরকারের বিকাশ', titleEn: 'Evolution of Representative Govt. in British India', summaryBn: '১৯০৯, ১৯১৯, ১৯৩৫ সালের আইন, বঙ্গভঙ্গ ও লাহোর প্রস্তাব', summaryEn: '1909–1935 India Acts, Partition of Bengal, and Lahore Resolution', isPublished: true },
  { id: 'civ2-ch-3', subjectId: 'civics-2nd', bookId: 'book-hsc2-civics-2nd', order: 3, titleBn: 'রাজনৈতিক ব্যক্তিত্ব ও স্বাধীন বাংলাদেশের অভ্যুদয়', titleEn: 'Political Leadership & Birth of Bangladesh', summaryBn: 'শেরে বাংলা, সোহরাওয়ার্দী, ভাসানী ও বঙ্গবন্ধু শেখ মুজিবুর রহমানের অবদান', summaryEn: 'Contributions of key Bengali political leaders to independence', isPublished: true },
  { id: 'civ2-ch-4', subjectId: 'civics-2nd', bookId: 'book-hsc2-civics-2nd', order: 4, titleBn: 'বাংলাদেশের সংবিধান', titleEn: 'Constitution of Bangladesh', summaryBn: '১৯৭২ সালের সংবিধানের বৈশিষ্ট্য, মূলনীতি, মৌলিক অধিকার ও সংশোধনী', summaryEn: '1972 Constitution features, fundamental rights, and amendments', isPublished: true },
  { id: 'civ2-ch-5', subjectId: 'civics-2nd', bookId: 'book-hsc2-civics-2nd', order: 5, titleBn: 'বাংলাদেশের সরকার ও প্রশাসনিক কাঠামো', titleEn: 'Government & Administrative Structure', summaryBn: 'আইন, শাসন ও বিচার বিভাগ, প্রধানমন্ত্রী, রাষ্ট্রপতি ও জাতীয় সংসদ', summaryEn: 'Legislature, executive, judiciary, and separation of powers', isPublished: true },
  { id: 'civ2-ch-6', subjectId: 'civics-2nd', bookId: 'book-hsc2-civics-2nd', order: 6, titleBn: 'স্থানীয় শাসন ব্যবস্থা', titleEn: 'Local Government System', summaryBn: 'ইউনিয়ন পরিষদ, উপজেলা পরিষদ, পৌরসভা ও সিটি কর্পোরেশন', summaryEn: 'Local governance tiers, functions, and decentralization', isPublished: true },
  { id: 'civ2-ch-7', subjectId: 'civics-2nd', bookId: 'book-hsc2-civics-2nd', order: 7, titleBn: 'সাংবিধানিক প্রতিষ্ঠান', titleEn: 'Constitutional Institutions', summaryBn: 'নির্বাচন কমিশন, সরকারি কর্ম কমিশন (PSC), মহাহিসাব নিরীক্ষক ও অ্যাটর্নি জেনারেল', summaryEn: 'EC, PSC, CAG, and Attorney General mandate', isPublished: true },
  { id: 'civ2-ch-8', subjectId: 'civics-2nd', bookId: 'book-hsc2-civics-2nd', order: 8, titleBn: 'বাংলাদেশের নির্বাচন ব্যবস্থা', titleEn: 'Electoral System of Bangladesh', summaryBn: 'প্রত্যক্ষ ও পরোক্ষ নির্বাচন, অবাধ ও নিরপেক্ষ নির্বাচনের শর্তাবলি', summaryEn: 'Direct vs indirect elections and electoral integrity', isPublished: true },
  { id: 'civ2-ch-9', subjectId: 'civics-2nd', bookId: 'book-hsc2-civics-2nd', order: 9, titleBn: 'বাংলাদেশের পররাষ্ট্রনীতি', titleEn: 'Foreign Policy of Bangladesh', summaryBn: '‘সবার সাথে বন্ধুত্ব, কারো সাথে বৈরিতা নয়’, জাতিসংঘ, সার্ক ও ওআইসি', summaryEn: 'Non-alignment, UN peacekeeping, SAARC, and bilateral diplomacy', isPublished: true },
  { id: 'civ2-ch-10', subjectId: 'civics-2nd', bookId: 'book-hsc2-civics-2nd', order: 10, titleBn: 'নাগরিক সমস্যা ও আমাদের করণীয়', titleEn: 'Civic Problems & Responsibilities', summaryBn: 'দুর্নীতি দমন, ইভটিজিং, মাদক ও জলবায়ু সচেতনতায় নাগরিক ভূমিকা', summaryEn: 'Anti-corruption, civic ethics, and social problem solving', isPublished: true },

  // ---- History 2nd Paper (existing: hist2-ch-1) ----
  { id: 'hist2-ch-2', subjectId: 'history-2nd', bookId: 'book-hsc2-history-2nd', order: 2, titleBn: 'ফরাসি বিপ্লব (১৭৮৯)', titleEn: 'The French Revolution (1789)', summaryBn: 'বাস্তিল দুর্গ পতন, রুশো-ভলতেয়ার-মন্তেস্কু ও মানবাধিকার ঘোষণা', summaryEn: 'Causes, Enlightenment thinkers, and Declaration of Rights', isPublished: true },
  { id: 'hist2-ch-3', subjectId: 'history-2nd', bookId: 'book-hsc2-history-2nd', order: 3, titleBn: 'প্রথম বিশ্বযুদ্ধ ও ভার্সাই সন্ধি', titleEn: 'World War I & Treaty of Versailles', summaryBn: '১৯১৪ সালের প্রেক্ষাপট, জোট রাজনীতি, ভার্সাই সন্ধি ও জাতিপুঞ্জ', summaryEn: 'Alliances, Sarajevo trigger, Versailles terms, and League of Nations', isPublished: true },
  { id: 'hist2-ch-4', subjectId: 'history-2nd', bookId: 'book-hsc2-history-2nd', order: 4, titleBn: 'বলশেভিক রুশ বিপ্লব (১৯১৭)', titleEn: 'Bolshevik Russian Revolution (1917)', summaryBn: 'জার শাসনের অবসান, লেনিন ও সোভিয়েত ইউনিয়ন প্রতিষ্ঠা', summaryEn: 'Tsar fall, Lenin leadership, and rise of the USSR', isPublished: true },
  { id: 'hist2-ch-5', subjectId: 'history-2nd', bookId: 'book-hsc2-history-2nd', order: 5, titleBn: 'ইউরোপে ফ্যাসিবাদ ও নাৎসিবাদ', titleEn: 'Fascism & Nazism in Europe', summaryBn: 'মুসোলিনি ও হিটলারের উত্থান, অর্থনৈতিক মহামন্দা ও তোষণনীতি', summaryEn: 'Interwar depression, totalitarianism, and appeasement policy', isPublished: true },
  { id: 'hist2-ch-6', subjectId: 'history-2nd', bookId: 'book-hsc2-history-2nd', order: 6, titleBn: 'দ্বিতীয় বিশ্বযুদ্ধ (১৯৩৯–১৯৪৫)', titleEn: 'World War II (1939–1945)', summaryBn: 'অক্ষ ও মিত্রশক্তি, পার্ল হারবার, হিরোশিমা ও ফলাফল', summaryEn: 'Axis vs Allies, major turning points, and global aftermath', isPublished: true },
  { id: 'hist2-ch-7', subjectId: 'history-2nd', bookId: 'book-hsc2-history-2nd', order: 7, titleBn: 'স্নায়ুযুদ্ধ (Cold War)', titleEn: 'The Cold War Era', summaryBn: 'NATO, ওয়ারশ প্যাক্ট, কিউবান মিসাইল সংকট ও বার্লিন প্রাচীর', summaryEn: 'Bipolar rivalry, alliances, and post-Cold War world order', isPublished: true },
  { id: 'hist2-ch-8', subjectId: 'history-2nd', bookId: 'book-hsc2-history-2nd', order: 8, titleBn: 'জাতিসংঘ ও বিশ্বশান্তি', titleEn: 'United Nations & World Peace', summaryBn: '১৯৪৫ সালের প্রতিষ্ঠা, অঙ্গসংগঠন, নিরাপত্তা পরিষদ ও শান্তিরক্ষা', summaryEn: 'UN organs, Security Council veto, and global peacekeeping', isPublished: true },

  // ---- Islamic History & Culture 2nd Paper (existing: ihis2-ch-1) ----
  { id: 'ihis2-ch-2', subjectId: 'islamic-history-2nd', bookId: 'book-hsc2-islamic-history-2nd', order: 2, titleBn: 'ভারতে মুসলিম শাসন প্রতিষ্ঠা', titleEn: 'Establishment of Muslim Rule in India', summaryBn: 'মুহাম্মদ বিন কাসিম, গজনভি, ঘোরি ও দিল্লি সালতানাতের সূচনা', summaryEn: 'Sindh conquest, early Turkish rulers, and Delhi Sultanate dawn', isPublished: true },
  { id: 'ihis2-ch-3', subjectId: 'islamic-history-2nd', bookId: 'book-hsc2-islamic-history-2nd', order: 3, titleBn: 'মোগল সাম্রাজ্য (বাবর থেকে আওরঙ্গজেব)', titleEn: 'The Mughal Empire', summaryBn: 'পানিপথের যুদ্ধ, আকবরের শাসন, স্থাপত্যকলা ও প্রশাসনিক সংস্কার', summaryEn: 'Panipat, Akbar policies, Mansabdari, and Mughal architecture', isPublished: true },
  { id: 'ihis2-ch-4', subjectId: 'islamic-history-2nd', bookId: 'book-hsc2-islamic-history-2nd', order: 4, titleBn: 'বাংলায় মুসলিম শাসন ও স্বাধীন সুলতানি যুগ', titleEn: 'Muslim Rule in Bengal', summaryBn: 'বখতিয়ার খলজি, ইলিয়াস শাহী ও হোসেন শাহী স্বর্ণযুগ', summaryEn: 'Iliyas Shahi and Husain Shahi cultural and economic eras', isPublished: true },
  { id: 'ihis2-ch-5', subjectId: 'islamic-history-2nd', bookId: 'book-hsc2-islamic-history-2nd', order: 5, titleBn: 'অটোমান (উসমানীয়) সাম্রাজ্য', titleEn: 'The Ottoman Empire', summaryBn: 'কনস্টান্টিনোপল বিজয়, সুলতান সুলাইমান ও সাংস্কৃতিক অবদান', summaryEn: 'Conquest of Constantinople and Suleiman the Magnificent', isPublished: true },
  { id: 'ihis2-ch-6', subjectId: 'islamic-history-2nd', bookId: 'book-hsc2-islamic-history-2nd', order: 6, titleBn: 'আধুনিক মুসলিম বিশ্ব ও সংস্কার আন্দোলন', titleEn: 'Modern Muslim World & Reform Movements', summaryBn: 'উপনিবেশবিরোধী আন্দোলন, শিক্ষা সংস্কার ও মধ্যপ্রাচ্যের জাগরণ', summaryEn: 'Educational reforms and independence movements in Muslim nations', isPublished: true },
  { id: 'ihis2-ch-7', subjectId: 'islamic-history-2nd', bookId: 'book-hsc2-islamic-history-2nd', order: 7, titleBn: 'আন্তর্জাতিক সংস্থা ও মুসলিম বিশ্ব', titleEn: 'International Bodies & Muslim World', summaryBn: 'OIC, আরব লিগ, IDB এবং বিশ্বশান্তিতে সহযোগিতা', summaryEn: 'Role of OIC, IDB, and diplomatic cooperation', isPublished: true },

  // ---- Geography 2nd Paper (existing: geo2-ch-1) ----
  { id: 'geo2-ch-2', subjectId: 'geography-2nd', bookId: 'book-hsc2-geography-2nd', order: 2, titleBn: 'জনসংখ্যা (Population Geography)', titleEn: 'Population Geography', summaryBn: 'জনসংখ্যার ঘনত্ব, জন্ম-মৃত্যুহার, অভিবাসন ও জনমিতিক পরিবর্তন', summaryEn: 'Density, fertility, migration, and demographic transition', isPublished: true },
  { id: 'geo2-ch-3', subjectId: 'geography-2nd', bookId: 'book-hsc2-geography-2nd', order: 3, titleBn: 'বসতি (Settlements)', titleEn: 'Human Settlements', summaryBn: 'গ্রামীণ ও শহুরে বসতির ধরন, নগরায়ণ ও পরিবেশগত প্রভাব', summaryEn: 'Rural vs urban settlement patterns and urbanization', isPublished: true },
  { id: 'geo2-ch-4', subjectId: 'geography-2nd', bookId: 'book-hsc2-geography-2nd', order: 4, titleBn: 'কৃষি ভূগোল', titleEn: 'Agricultural Geography', summaryBn: 'ধান, গম, চা, পাট উৎপাদন বণ্টন ও ভৌগোলিক নিয়ামক', summaryEn: 'Major global crops and climatic requirements', isPublished: true },
  { id: 'geo2-ch-5', subjectId: 'geography-2nd', bookId: 'book-hsc2-geography-2nd', order: 5, titleBn: 'খনিজ ও শক্তি সম্পদ', titleEn: 'Mineral & Energy Resources', summaryBn: 'কয়লা, খনিজ তেল, প্রাকৃতিক গ্যাস ও নবায়নযোগ্য শক্তি', summaryEn: 'Fossil fuels, hydro/solar power, and reserves distribution', isPublished: true },
  { id: 'geo2-ch-6', subjectId: 'geography-2nd', bookId: 'book-hsc2-geography-2nd', order: 6, titleBn: 'শিল্প ভূগোল', titleEn: 'Industrial Geography', summaryBn: 'লৌহ-ইস্পাত, বস্ত্র ও তথ্যপ্রযুক্তি শিল্পের অবস্থানগত নিয়ামক', summaryEn: 'Weber location factors and major global industries', isPublished: true },
  { id: 'geo2-ch-7', subjectId: 'geography-2nd', bookId: 'book-hsc2-geography-2nd', order: 7, titleBn: 'পরিবহন ও যোগাযোগ', titleEn: 'Transport & Communication', summaryBn: 'স্থল, নৌ ও আকাশপথ এবং বিশ্ব বাণিজ্যের সংযোগ', summaryEn: 'Shipping canals, rail corridors, and global logistics', isPublished: true },
  { id: 'geo2-ch-8', subjectId: 'geography-2nd', bookId: 'book-hsc2-geography-2nd', order: 8, titleBn: 'বাণিজ্য ও পরিবেশ দূষণ', titleEn: 'Trade & Environmental Pollution', summaryBn: 'বায়ু-পানি দূষণ, জলবায়ু পরিবর্তন ও টেকসই ব্যবস্থাপনা', summaryEn: 'Pollution types, global warming, and mitigation steps', isPublished: true },

  // ---- Logic 2nd Paper (existing: log2-ch-1) ----
  { id: 'log2-ch-2', subjectId: 'logic-2nd', bookId: 'book-hsc2-logic-2nd', order: 2, titleBn: 'যৌক্তিক সংজ্ঞা (Logical Definition)', titleEn: 'Logical Definition', summaryBn: 'সংজ্ঞার ৫টি নিয়ম ও অতিব্যাপক, অব্যাপক, চক্রক সংজ্ঞার অনুপপত্তি', summaryEn: 'Rules of logical definition and associated fallacies', isPublished: true },
  { id: 'log2-ch-3', subjectId: 'logic-2nd', bookId: 'book-hsc2-logic-2nd', order: 3, titleBn: 'আরোহের প্রকারভেদ', titleEn: 'Types of Induction', summaryBn: 'প্রকৃত আরোহ (বৈজ্ঞানিক, অবৈজ্ঞানিক, সাদৃশ্যানুমান) ও অপ্রকৃত আরোহ', summaryEn: 'Scientific, unscientific, analogical, and perfect induction', isPublished: true },
  { id: 'log2-ch-4', subjectId: 'logic-2nd', bookId: 'book-hsc2-logic-2nd', order: 4, titleBn: 'আরোহের ভিত্তি ও কার্যকারণ নীতি', titleEn: 'Grounds of Induction & Causation', summaryBn: 'প্রকৃতির একরূপতা নীতি, কার্যকারণ নিয়ম, নিরীক্ষণ ও পরীক্ষণ', summaryEn: 'Uniformity of nature, causation, observation, and experiment', isPublished: true },
  { id: 'log2-ch-5', subjectId: 'logic-2nd', bookId: 'book-hsc2-logic-2nd', order: 5, titleBn: 'কার্যকারণ ও মিলের পরীক্ষামূলক পদ্ধতি', titleEn: 'Mill’s Experimental Methods', summaryBn: 'অন্বয়ী, ব্যতিরেকী, যুক্ত অন্বয়ী-ব্যতিরেকী, সহপরিবর্তন ও পরিশেষ পদ্ধতি', summaryEn: 'Mill’s five canons of experimental inquiry', isPublished: true },
  { id: 'log2-ch-6', subjectId: 'logic-2nd', bookId: 'book-hsc2-logic-2nd', order: 6, titleBn: 'ব্যাখ্যা (Explanation)', titleEn: 'Scientific Explanation', summaryBn: 'বৈজ্ঞানিক ও লৌকিক ব্যাখ্যা এবং বিশ্লেষণ, অন্তর্ভুক্তি ও শৃঙ্খলযোজন', summaryEn: 'Scientific vs popular explanation and its forms', isPublished: true },
  { id: 'log2-ch-7', subjectId: 'logic-2nd', bookId: 'book-hsc2-logic-2nd', order: 7, titleBn: 'শ্রেণিকরণ ও প্রকল্প (Classification & Hypothesis)', titleEn: 'Classification & Hypothesis', summaryBn: 'প্রাকৃতিক ও কৃত্রিম শ্রেণিকরণ এবং বৈধ প্রকল্পের শর্তাবলি', summaryEn: 'Rules of classification and testing scientific hypotheses', isPublished: true },

  // ---- Sociology 2nd Paper (existing: soc2-ch-1) ----
  { id: 'soc2-ch-2', subjectId: 'sociology-2nd', bookId: 'book-hsc2-sociology-2nd', order: 2, titleBn: 'বাংলাদেশের সমাজ ও সংস্কৃতি', titleEn: 'Society & Culture of Bangladesh', summaryBn: 'বস্তুগত ও অবস্তুগত সংস্কৃতি, বাঙালি সংস্কৃতির উপাদান ও বিবর্তন', summaryEn: 'Material vs non-material culture and Bengali heritage', isPublished: true },
  { id: 'soc2-ch-3', subjectId: 'sociology-2nd', bookId: 'book-hsc2-sociology-2nd', order: 3, titleBn: 'প্রত্নতত্ত্ব ও প্রাচীন বাংলার সমাজ', titleEn: 'Archaeology & Ancient Bengal', summaryBn: 'মহাস্থানগড়, পাহাড়পুর, ময়নামতি ও উয়ারী-বটেশ্বর সভ্যতা', summaryEn: 'Archaeological sites revealing early Bengali urban life', isPublished: true },
  { id: 'soc2-ch-4', subjectId: 'sociology-2nd', bookId: 'book-hsc2-sociology-2nd', order: 4, titleBn: 'বাংলাদেশের নৃগোষ্ঠীগত জীবনধারা', titleEn: 'Ethnic Communities of Bangladesh', summaryBn: 'চাকমা, মারমা, গারো, সাঁওতাল ও মণিপুরি সমাজ ও সংস্কৃতি', summaryEn: 'Social structure and traditions of indigenous communities', isPublished: true },
  { id: 'soc2-ch-5', subjectId: 'sociology-2nd', bookId: 'book-hsc2-sociology-2nd', order: 5, titleBn: 'বাংলাদেশের অভ্যুদয়ের সামাজিক প্রেক্ষাপট', titleEn: 'Social Context of Bangladesh Liberation', summaryBn: 'ভাষা আন্দোলন, বৈষম্য ও মুক্তিযুদ্ধের সামাজিক ঐক্য', summaryEn: 'Social mobilization behind 1952 and 1971', isPublished: true },
  { id: 'soc2-ch-6', subjectId: 'sociology-2nd', bookId: 'book-hsc2-sociology-2nd', order: 6, titleBn: 'বাংলাদেশের গ্রামীণ ও শহুরে সমাজ', titleEn: 'Rural & Urban Society in Bangladesh', summaryBn: 'সামাজিক স্তরবিন্যাস, গ্রামীণ ক্ষমতা কাঠামো ও নগরায়ণ', summaryEn: 'Rural power structures and rapid urban transformation', isPublished: true },
  { id: 'soc2-ch-7', subjectId: 'sociology-2nd', bookId: 'book-hsc2-sociology-2nd', order: 7, titleBn: 'বাংলাদেশের বিবাহ, পরিবার ও জ্ঞাতিসম্পর্ক', titleEn: 'Marriage, Family & Kinship', summaryBn: 'পরিবারের ধরন, বিবাহ রীতি ও আধুনিক সমাজে পরিবর্তন', summaryEn: 'Changing family forms and kinship ties', isPublished: true },
  { id: 'soc2-ch-8', subjectId: 'sociology-2nd', bookId: 'book-hsc2-sociology-2nd', order: 8, titleBn: 'সামাজিক পরিবর্তন ও সমস্যা', titleEn: 'Social Change & Contemporary Problems', summaryBn: 'যৌতুক, কিশোর অপরাধ, মাদকাসক্তি ও নারীর ক্ষমতায়ন', summaryEn: 'Drivers of social change and civic remedies', isPublished: true },

  // ---- Psychology 2nd Paper (existing: psy2-ch-1) ----
  { id: 'psy2-ch-2', subjectId: 'psychology-2nd', bookId: 'book-hsc2-psychology-2nd', order: 2, titleBn: 'ব্যক্তিত্ব (Personality)', titleEn: 'Personality', summaryBn: 'ফ্রয়েডের মনঃসমীক্ষণ তত্ত্ব, সংলক্ষণ তত্ত্ব ও ব্যক্তিত্ব পরিমাপ', summaryEn: 'Freud Id-Ego-Superego, trait models, and assessment', isPublished: true },
  { id: 'psy2-ch-3', subjectId: 'psychology-2nd', bookId: 'book-hsc2-psychology-2nd', order: 3, titleBn: 'মনোভাব (Attitude)', titleEn: 'Attitude', summaryBn: 'মনোভাবের উপাদান, গঠন, পরিবর্তন ও পরিমাপ পদ্ধতি (লিকার্ট স্কেল)', summaryEn: 'Components of attitude, persuasion, and Likert scaling', isPublished: true },
  { id: 'psy2-ch-4', subjectId: 'psychology-2nd', bookId: 'book-hsc2-psychology-2nd', order: 4, titleBn: 'পরিবেশের প্রভাব ও আচরণ', titleEn: 'Environmental Influences on Behaviour', summaryBn: 'শব্দদূষণ, তাপমাত্রা, ভিড় ও সামাজিক পরিবেশের মনস্তাত্ত্বিক প্রভাব', summaryEn: 'Crowding, noise, stress, and adaptive human behavior', isPublished: true },
  { id: 'psy2-ch-5', subjectId: 'psychology-2nd', bookId: 'book-hsc2-psychology-2nd', order: 5, titleBn: 'মানসিক চাপ ও চাপ মোকাবিলা', titleEn: 'Stress & Coping Strategies', summaryBn: 'চাপের উৎস, শারীরিক-মানসিক প্রভাব ও সুস্থ মোকাবিলা কৌশল', summaryEn: 'Stressors, fight-or-flight, and problem-focused coping', isPublished: true },
  { id: 'psy2-ch-6', subjectId: 'psychology-2nd', bookId: 'book-hsc2-psychology-2nd', order: 6, titleBn: 'মূল্যবোধ ও নৈতিক বিকাশ', titleEn: 'Values & Moral Development', summaryBn: 'সামাজিক মূল্যবোধ, কোহলবার্গের নৈতিক বিকাশের ধাপসমূহ', summaryEn: 'Personal values and Kohlberg stages of moral reasoning', isPublished: true },
  { id: 'psy2-ch-7', subjectId: 'psychology-2nd', bookId: 'book-hsc2-psychology-2nd', order: 7, titleBn: 'মনোবিজ্ঞানে পরিসংখ্যান ও গবেষণা', titleEn: 'Statistics & Research in Psychology', summaryBn: 'গড়, মধ্যক, প্রচুরক, আদর্শ বিচ্যুতি ও সহ-সম্বন্ধ ধারণা', summaryEn: 'Mean, median, mode, standard deviation, and correlation', isPublished: true },
];

export const HSC2_TOPICS_PACK: SeedTopicItem[] = [
  // Compulsory
  { id: 'tp-hsc2-ban2-1', subjectId: 'bangla-2nd', chapterId: 'ban2-ch-2', bookId: 'book-hsc2-bangla-2nd', unitLabel: 'Unit 2.1', order: 1, titleBn: 'ণত্ব ও ষত্ব বিধানের মূল নিয়ম ও ব্যতিক্রম', titleEn: 'Natva & Shatva Rules and Exceptions', isPublished: true },
  { id: 'tp-hsc2-ban2-2', subjectId: 'bangla-2nd', chapterId: 'ban2-ch-4', bookId: 'book-hsc2-bangla-2nd', unitLabel: 'Unit 4.1', order: 1, titleBn: 'দ্বন্দ্ব, কর্মধারয়, তৎপুরুষ, বহুব্রীহি, দ্বিগু ও অব্যয়ীভাব সমাস', titleEn: 'Six Major Forms of Bangla Samasa', isPublished: true },
  { id: 'tp-hsc2-ban2-3', subjectId: 'bangla-2nd', chapterId: 'ban2-ch-5', bookId: 'book-hsc2-bangla-2nd', unitLabel: 'Unit 5.1', order: 1, titleBn: 'সরল, জটিল ও যৌগিক বাক্যে রূপান্তর কৌশল', titleEn: 'Simple, Complex & Compound Transformations', isPublished: true },
  { id: 'tp-hsc2-eng2-1', subjectId: 'english-2nd', chapterId: 'eng2-ch-2', bookId: 'book-hsc2-english-2nd', unitLabel: 'Unit 2.1', order: 1, titleBn: 'Would rather, Had better, Let alone ও Was born', titleEn: 'High-Frequency HSC Phrases & Modals', isPublished: true },
  { id: 'tp-hsc2-eng2-2', subjectId: 'english-2nd', chapterId: 'eng2-ch-6', bookId: 'book-hsc2-english-2nd', unitLabel: 'Unit 6.1', order: 1, titleBn: 'Pre-modifier (Adjective/Participle/Determiner) ও Post-modifier', titleEn: 'Pre-modifiers & Post-modifiers in Passages', isPublished: true },
  { id: 'tp-hsc2-eng2-3', subjectId: 'english-2nd', chapterId: 'eng2-ch-7', bookId: 'book-hsc2-english-2nd', unitLabel: 'Unit 7.1', order: 1, titleBn: 'Cohesion Connectors: However, Moreover, Consequently', titleEn: 'Academic Discourse Connectors', isPublished: true },

  // Science
  { id: 'tp-hsc2-phy2-1', subjectId: 'physics-2nd', chapterId: 'phy2-ch-1', bookId: 'book-hsc2-physics-2nd', unitLabel: 'Ch 1.1', order: 1, titleBn: 'সমোষ্ণ ও রুদ্ধতাপীয় প্রক্রিয়া এবং কার্নো ইঞ্জিনের দক্ষতা', titleEn: 'Isothermal/Adiabatic Processes & Carnot Efficiency', isPublished: true },
  { id: 'tp-hsc2-phy2-2', subjectId: 'physics-2nd', chapterId: 'phy2-ch-2', bookId: 'book-hsc2-physics-2nd', unitLabel: 'Ch 2.1', order: 1, titleBn: 'গাউসের সূত্র, ধারকত্ব ও ধারকের সঞ্চিত শক্তি', titleEn: 'Gauss Law, Capacitance & Energy Stored', isPublished: true },
  { id: 'tp-hsc2-phy2-3', subjectId: 'physics-2nd', chapterId: 'phy2-ch-3', bookId: 'book-hsc2-physics-2nd', unitLabel: 'Ch 3.1', order: 1, titleBn: 'কার্শফের সূত্র, হুইটস্টোন ব্রিজ ও মিটার ব্রিজ', titleEn: 'Kirchhoff Laws & Wheatstone Bridge', isPublished: true },
  { id: 'tp-hsc2-phy2-4', subjectId: 'physics-2nd', chapterId: 'phy2-ch-8', bookId: 'book-hsc2-physics-2nd', unitLabel: 'Ch 8.1', order: 1, titleBn: 'আপেক্ষিকতা (Time Dilation) ও আইনস্টাইনের আলোক-তড়িৎ সমীকরণ', titleEn: 'Relativity & Einstein Photoelectric Equation', isPublished: true },
  { id: 'tp-hsc2-phy2-5', subjectId: 'physics-2nd', chapterId: 'phy2-ch-10', bookId: 'book-hsc2-physics-2nd', unitLabel: 'Ch 10.1', order: 1, titleBn: 'p-n জাংশন ডায়োড, পূর্ণ-তরঙ্গ রেক্টিফায়ার ও ট্রানজিস্টর', titleEn: 'Diode Rectification & Transistor Gain', isPublished: true },
  { id: 'tp-hsc2-chem2-1', subjectId: 'chemistry-2nd', chapterId: 'chem2-ch-1', bookId: 'book-hsc2-chemistry-2nd', unitLabel: 'Ch 1.1', order: 1, titleBn: 'বয়েল, চার্লস, গ্রাহাম ও ভ্যানডার ওয়ালস সমীকরণ', titleEn: 'Gas Laws & Real Gas Deviation', isPublished: true },
  { id: 'tp-hsc2-chem2-2', subjectId: 'chemistry-2nd', chapterId: 'chem2-ch-2', bookId: 'book-hsc2-chemistry-2nd', unitLabel: 'Ch 2.1', order: 1, titleBn: 'SN1/SN2 বিক্রিয়া, মার্কনিকভ নিয়ম ও অ্যালডিহাইড/কিটোন শনাক্তকরণ', titleEn: 'SN1/SN2, Markovnikov & Carbonyl Tests', isPublished: true },
  { id: 'tp-hsc2-chem2-3', subjectId: 'chemistry-2nd', chapterId: 'chem2-ch-3', bookId: 'book-hsc2-chemistry-2nd', unitLabel: 'Ch 3.1', order: 1, titleBn: 'জারণ-বিজারণ অর্ধ-বিক্রিয়া ও টাইট্রেশন হিসাব', titleEn: 'Redox Half-Reactions & Titration Math', isPublished: true },
  { id: 'tp-hsc2-chem2-4', subjectId: 'chemistry-2nd', chapterId: 'chem2-ch-4', bookId: 'book-hsc2-chemistry-2nd', unitLabel: 'Ch 4.1', order: 1, titleBn: 'ফ্যারাডের প্রথম সূত্র ও নার্নস্ট কোষ বিভব', titleEn: 'Faraday Law & Nernst Equation', isPublished: true },
  { id: 'tp-hsc2-bio2-1', subjectId: 'biology-2nd', chapterId: 'bio2-ch-4', bookId: 'book-hsc2-biology-2nd', unitLabel: 'Ch 4.1', order: 1, titleBn: 'হৃৎপিণ্ডের কপাটিকা, কার্ডিয়াক চক্র ও রক্ত জমাট বাঁধা', titleEn: 'Cardiac Cycle, Valves & Blood Clotting', isPublished: true },
  { id: 'tp-hsc2-bio2-2', subjectId: 'biology-2nd', chapterId: 'bio2-ch-6', bookId: 'book-hsc2-biology-2nd', unitLabel: 'Ch 6.1', order: 1, titleBn: 'নেফ্রনের গঠন ও মূত্র তৈরির তিনটি ধাপ', titleEn: 'Nephron Structure & Urine Formation', isPublished: true },
  { id: 'tp-hsc2-bio2-3', subjectId: 'biology-2nd', chapterId: 'bio2-ch-11', bookId: 'book-hsc2-biology-2nd', unitLabel: 'Ch 11.1', order: 1, titleBn: 'মেন্ডেলের ১ম ও ২য় সূত্র এবং লিঙ্গ-সংযুক্ত বংশগতি', titleEn: 'Mendelian Ratios & Sex-Linked Inheritance', isPublished: true },
  { id: 'tp-hsc2-math2-1', subjectId: 'higher-math-2nd', chapterId: 'math2-ch-3', bookId: 'book-hsc2-higher-math-2nd', unitLabel: 'Ch 3.1', order: 1, titleBn: 'জটিল সংখ্যার মডুলাস, আর্গুমেন্ট ও এককের ঘনমূল', titleEn: 'Modulus, Argument & Cube Roots of Unity', isPublished: true },
  { id: 'tp-hsc2-math2-2', subjectId: 'higher-math-2nd', chapterId: 'math2-ch-6', bookId: 'book-hsc2-higher-math-2nd', unitLabel: 'Ch 6.1', order: 1, titleBn: 'পরাবৃত্ত, উপবৃত্ত ও অধিবৃত্তের উৎকেন্দ্রিকতা ও উপকেন্দ্র', titleEn: 'Conics Eccentricity, Foci & Directrix', isPublished: true },
  { id: 'tp-hsc2-math2-3', subjectId: 'higher-math-2nd', chapterId: 'math2-ch-10', bookId: 'book-hsc2-higher-math-2nd', unitLabel: 'Ch 10.1', order: 1, titleBn: 'পরিমিত ব্যবধান ও শর্তাধীন সম্ভাবনা', titleEn: 'Standard Deviation & Conditional Probability', isPublished: true },

  // Business Studies
  { id: 'tp-hsc2-acc2-1', subjectId: 'accounting-2nd', chapterId: 'acc2-ch-4', bookId: 'book-hsc2-accounting-2nd', unitLabel: 'Ch 4.1', order: 1, titleBn: 'সমহার, অধিহার ও অবহারে শেয়ার ইস্যু জাবেদা', titleEn: 'Share Issue at Par, Premium & Discount', isPublished: true },
  { id: 'tp-hsc2-acc2-2', subjectId: 'accounting-2nd', chapterId: 'acc2-ch-6', bookId: 'book-hsc2-accounting-2nd', unitLabel: 'Ch 6.1', order: 1, titleBn: 'চলতি অনুপাত, ত্বরিত অনুপাত ও মোট মুনাফা অনুপাত', titleEn: 'Liquidity & Profitability Ratios', isPublished: true },
  { id: 'tp-hsc2-bus2-1', subjectId: 'business-org-2nd', chapterId: 'bus2-ch-2', bookId: 'book-hsc2-business-org-2nd', unitLabel: 'Ch 2.1', order: 1, titleBn: 'হেনরি ফেয়লের ১৪টি প্রশাসনিক নীতিমালা', titleEn: 'Fayol 14 Principles of Management', isPublished: true },
  { id: 'tp-hsc2-fin2-1', subjectId: 'finance-2nd', chapterId: 'fin2-ch-2', bookId: 'book-hsc2-finance-2nd', unitLabel: 'Ch 2.1', order: 1, titleBn: 'কেন্দ্রীয় ব্যাংকের ঋণ নিয়ন্ত্রণ পদ্ধতি (ব্যাংক হার, খোলা বাজার)', titleEn: 'Central Bank Monetary Control Tools', isPublished: true },
  { id: 'tp-hsc2-pm2-1', subjectId: 'production-mgmt-2nd', chapterId: 'pm2-ch-4', bookId: 'book-hsc2-production-mgmt-2nd', unitLabel: 'Ch 4.1', order: 1, titleBn: 'বিপণন মিশ্রণ (4P) ও পণ্যের জীবনচক্র', titleEn: 'Marketing Mix (4Ps) & Product Life Cycle', isPublished: true },

  // Humanities
  { id: 'tp-hsc2-eco2-1', subjectId: 'economics-2nd', chapterId: 'eco2-ch-7', bookId: 'book-hsc2-economics-2nd', unitLabel: 'Ch 7.1', order: 1, titleBn: 'চাহিদা-তাড়িত ও ব্যয়-তাড়িত মুদ্রাস্ফীতি ও নিয়ন্ত্রণ', titleEn: 'Demand-Pull vs Cost-Push Inflation', isPublished: true },
  { id: 'tp-hsc2-civ2-1', subjectId: 'civics-2nd', chapterId: 'civ2-ch-4', bookId: 'book-hsc2-civics-2nd', unitLabel: 'Ch 4.1', order: 1, titleBn: '১৯৭২ সালের সংবিধানের ৪টি মূলনীতি ও মৌলিক অধিকার', titleEn: '1972 Constitution Pillars & Rights', isPublished: true },
  { id: 'tp-hsc2-hist2-1', subjectId: 'history-2nd', chapterId: 'hist2-ch-2', bookId: 'book-hsc2-history-2nd', unitLabel: 'Ch 2.1', order: 1, titleBn: 'ফরাসি বিপ্লবের কারণ ও দার্শনিকদের ভূমিকা', titleEn: 'French Revolution Causes & Philosophers', isPublished: true },
  { id: 'tp-hsc2-ihis2-1', subjectId: 'islamic-history-2nd', chapterId: 'ihis2-ch-3', bookId: 'book-hsc2-islamic-history-2nd', unitLabel: 'Ch 3.1', order: 1, titleBn: 'আকবরের দীন-ই-ইলাহী ও মনসবদারী প্রথা', titleEn: 'Akbar Administration & Mansabdari', isPublished: true },
  { id: 'tp-hsc2-geo2-1', subjectId: 'geography-2nd', chapterId: 'geo2-ch-5', bookId: 'book-hsc2-geography-2nd', unitLabel: 'Ch 5.1', order: 1, titleBn: 'বাংলাদেশের প্রাকৃতিক গ্যাস ও নবায়নযোগ্য শক্তি', titleEn: 'Natural Gas & Renewable Energy', isPublished: true },
  { id: 'tp-hsc2-log2-1', subjectId: 'logic-2nd', chapterId: 'log2-ch-5', bookId: 'book-hsc2-logic-2nd', unitLabel: 'Ch 5.1', order: 1, titleBn: 'মিলের অন্বয়ী ও ব্যতিরেকী পদ্ধতি', titleEn: 'Mill Method of Agreement & Difference', isPublished: true },
  { id: 'tp-hsc2-soc2-1', subjectId: 'sociology-2nd', chapterId: 'soc2-ch-4', bookId: 'book-hsc2-sociology-2nd', unitLabel: 'Ch 4.1', order: 1, titleBn: 'বাংলাদেশের ক্ষুদ্র নৃগোষ্ঠীর পরিবার ও সংস্কৃতি', titleEn: 'Ethnic Heritage & Social Structure', isPublished: true },
  { id: 'tp-hsc2-psy2-1', subjectId: 'psychology-2nd', chapterId: 'psy2-ch-2', bookId: 'book-hsc2-psychology-2nd', unitLabel: 'Ch 2.1', order: 1, titleBn: 'সিগমুন্ড ফ্রয়েডের ব্যক্তিত্ব কাঠামো (Id, Ego, Superego)', titleEn: 'Freudian Personality Structure', isPublished: true },
];

type Hsc2ExamSeed = SeedExamItem & {
  classId: 'hsc-2nd';
  examCategory: ExamCategory;
};

const NOW_FROM = '2024-01-01T00:00:00.000Z';
const NOW_UNTIL = '2030-12-31T23:59:59.000Z';

function makeExam(
  id: string,
  title: string,
  instructions: string,
  subjectId: string,
  groupId: HscGroupId,
  examCategory: ExamCategory,
  questionIds: string[],
  durationMinutes: number,
  negativeMarkingPerWrong = 0.25
): Hsc2ExamSeed {
  return {
    id,
    title,
    instructions,
    subjectId,
    classId: 'hsc-2nd',
    groupId,
    examCategory,
    questionIds,
    durationMinutes,
    totalMarks: questionIds.length,
    negativeMarkingPerWrong,
    availableFrom: NOW_FROM,
    availableUntil: NOW_UNTIL,
    resultReleaseAt: NOW_FROM,
    isPublished: true,
  };
}

/**
 * 14 structured HSC 2nd Year (`hsc-2nd`) Model Tests, Pre-Test, Test Exam & Board Revision Exams.
 * Every referenced questionId exists in either `HSC_MCQS_PACK` or `HSC2_MCQS_PACK`.
 */
export const HSC2_EXAMS_PACK: Hsc2ExamSeed[] = [
  makeExam(
    'exam-hsc2-bangla2-model',
    'HSC ২য় বর্ষ বাংলা ২য় পত্র — ব্যাকরণ ও নির্মিতি মডেল টেস্ট',
    'বাংলা উচ্চারণ, বানান, সমাস, বাক্যতত্ত্ব ও অপপ্রয়োগ থেকে বোর্ডমানের বহুনির্বাচনি পরীক্ষা।',
    'bangla-2nd',
    'science',
    'test_exam',
    ['mcq-ban2-spell-1', 'mcq-ban2-spell-2', 'mcq-textbook-ban2-1', 'mcq-hsc2-ban2-1', 'mcq-hsc2-ban2-2', 'mcq-hsc2-ban2-3', 'mcq-hsc2-ban2-4', 'mcq-hsc2-ban2-5'],
    12,
    0
  ),
  makeExam(
    'exam-hsc2-eng2-grammar',
    'HSC ২য় বর্ষ ইংরেজি ২য় পত্র — Grammar Mastery Test',
    'Prepositions, Modifiers, Connectors, Narration, Conditionals & Right Form of Verbs.',
    'english-2nd',
    'science',
    'test_exam',
    ['mcq-eng2-prep-1', 'mcq-eng2-cond-2', 'mcq-eng2-mod-3', 'mcq-college-eng2-1', 'mcq-hsc2-eng2-1', 'mcq-hsc2-eng2-2', 'mcq-hsc2-eng2-3', 'mcq-hsc2-eng2-4'],
    12,
    0
  ),
  makeExam(
    'exam-hsc2-phy2-full',
    'HSC পদার্থবিজ্ঞান ২য় পত্র — সম্পূর্ণ টেস্ট পরীক্ষা',
    'তাপগতিবিদ্যা, স্থির ও চল তড়িৎ, চুম্বকত্ব, অপটিক্স, আধুনিক পদার্থবিজ্ঞান ও ইলেকট্রনিক্স।',
    'physics-2nd',
    'science',
    'board_prep',
    ['mcq-phy2-thermo-1', 'mcq-phy2-thermo-2', 'mcq-phy2-elec-3', 'mcq-phy2-elec-4', 'mcq-phy2-opt-5', 'mcq-phy2-mod-6', 'mcq-textbook-phy2-1', 'mcq-college-phy2-1', 'mcq-hsc2-phy2-1', 'mcq-hsc2-phy2-2', 'mcq-hsc2-phy2-3', 'mcq-hsc2-phy2-4'],
    20,
    0.25
  ),
  makeExam(
    'exam-hsc2-chem2-full',
    'HSC রসায়ন ২য় পত্র — জৈব, পরিমাণগত ও তড়িৎ রসায়ন মডেল টেস্ট',
    'পরিবেশ, জৈব, পরিমাণগত, তড়িৎ ও অর্থনৈতিক রসায়ন অধ্যায়ের বাছাইকৃত বোর্ড প্রশ্ন।',
    'chemistry-2nd',
    'science',
    'board_prep',
    ['mcq-chem2-gas-1', 'mcq-chem2-org-1', 'mcq-chem2-org-2', 'mcq-chem2-org-3', 'mcq-chem2-org-4', 'mcq-college-chem2-1', 'mcq-hsc2-chem2-1', 'mcq-hsc2-chem2-2', 'mcq-hsc2-chem2-3', 'mcq-hsc2-chem2-4'],
    18,
    0.25
  ),
  makeExam(
    'exam-hsc2-bio2-full',
    'HSC জীববিজ্ঞান ২য় পত্র (প্রাণিবিজ্ঞান) — টেস্ট পরীক্ষা',
    'প্রাণিবৈচিত্র্য, হাইড্রা, পরিপাক, রক্তসংবহন, শ্বসন, বৃক্ক ও জিনতত্ত্ব থেকে সমন্বিত প্রশ্ন।',
    'biology-2nd',
    'science',
    'pre_test',
    ['mcq-bio2-blood-1', 'mcq-bio2-blood-2', 'mcq-bio2-blood-3', 'mcq-textbook-bio2-1', 'mcq-hsc2-bio2-1', 'mcq-hsc2-bio2-2', 'mcq-hsc2-bio2-3', 'mcq-hsc2-bio2-4', 'mcq-hsc2-bio2-5'],
    15,
    0.25
  ),
  makeExam(
    'exam-hsc2-math2-full',
    'HSC উচ্চতর গণিত ২য় পত্র — পূর্ণাঙ্গ প্রাক-নির্বাচনী পরীক্ষা',
    'জটিল সংখ্যা, বহুপদী, দ্বিপদী, কনিক, বিপরীত ত্রিকোণমিতি, স্থিতিবিদ্যা ও সম্ভাবনা।',
    'higher-math-2nd',
    'science',
    'pre_test',
    ['mcq-math2-comp-1', 'mcq-math2-comp-2', 'mcq-math2-poly-3', 'mcq-college-math2-1', 'mcq-hsc2-math2-1', 'mcq-hsc2-math2-2', 'mcq-hsc2-math2-3', 'mcq-hsc2-math2-4', 'mcq-hsc2-math2-5'],
    20,
    0.25
  ),
  makeExam(
    'exam-hsc2-acc2-full',
    'HSC হিসাববিজ্ঞান ২য় পত্র — শেয়ার, আর্থিক বিবরণী ও উৎপাদন ব্যয়',
    'যৌথ মূলধনী কোম্পানি, অংশীদারি, অনুপাত বিশ্লেষণ, নগদ প্রবাহ ও FIFO/LIFO।',
    'accounting-2nd',
    'business-studies',
    'test_exam',
    ['mcq-textbook-acc2-1', 'mcq-hsc2-acc2-1', 'mcq-hsc2-acc2-2', 'mcq-hsc2-acc2-3', 'mcq-hsc2-acc2-4', 'mcq-hsc2-acc2-5'],
    12,
    0
  ),
  makeExam(
    'exam-hsc2-bus2-full',
    'HSC ব্যবসায় সংগঠন ও ব্যবস্থাপনা ২য় পত্র — পূর্ণাঙ্গ টেস্ট',
    'ফেয়লের ১৪ নীতি, পরিকল্পনা, সংগঠন, প্রেষণা, নেতৃত্ব ও নিয়ন্ত্রণ।',
    'business-org-2nd',
    'business-studies',
    'board_prep',
    ['mcq-college-bus2-1', 'mcq-hsc2-bus2-1', 'mcq-hsc2-bus2-2', 'mcq-hsc2-bus2-3', 'mcq-hsc2-bus2-4', 'mcq-hsc2-bus2-5'],
    12,
    0
  ),
  makeExam(
    'exam-hsc2-fin2-full',
    'HSC ফিন্যান্স, ব্যাংকিং ও বিমা ২য় পত্র — বোর্ড প্রস্তুতি',
    'কেন্দ্রীয় ব্যাংক, বাণিজ্যিক ব্যাংক, হস্তান্তরযোগ্য দলিল, ই-ব্যাংকিং ও বিমা নীতি।',
    'finance-2nd',
    'business-studies',
    'board_prep',
    ['mcq-textbook-fin2-1', 'mcq-hsc2-fin2-1', 'mcq-hsc2-fin2-2', 'mcq-hsc2-fin2-3', 'mcq-hsc2-fin2-4', 'mcq-hsc2-fin2-5'],
    12,
    0
  ),
  makeExam(
    'exam-hsc2-pm2-full',
    'HSC উৎপাদন ব্যবস্থাপনা ও বিপণন ২য় পত্র — মডেল টেস্ট',
    'বিপণন পরিবেশ, 4P বিপণন মিশ্রণ, পণ্যের জীবনচক্র ও বণ্টন প্রণালি।',
    'production-mgmt-2nd',
    'business-studies',
    'revision',
    ['mcq-hsc2-pm2-1', 'mcq-hsc2-pm2-2', 'mcq-hsc2-pm2-3', 'mcq-hsc2-pm2-4'],
    10,
    0
  ),
  makeExam(
    'exam-hsc2-eco2-full',
    'HSC অর্থনীতি ২য় পত্র — বাংলাদেশের অর্থনীতি মডেল টেস্ট',
    'কৃষি, শিল্প, জনসংখ্যা, মুদ্রাস্ফীতি, আন্তর্জাতিক বাণিজ্য ও সরকারি অর্থব্যবস্থা।',
    'economics-2nd',
    'humanities',
    'test_exam',
    ['mcq-textbook-eco2-1', 'mcq-hsc2-eco2-1', 'mcq-hsc2-eco2-2', 'mcq-hsc2-eco2-3', 'mcq-hsc2-eco2-4', 'mcq-hsc2-eco2-5'],
    12,
    0
  ),
  makeExam(
    'exam-hsc2-civ2-full',
    'HSC পৌরনীতি ও সুশাসন ২য় পত্র — সংবিধান ও মুক্তিযুদ্ধ টেস্ট',
    'ব্রিটিশ আমলের আইন, ভাষা আন্দোলন, ১৯৭২ সংবিধান, নির্বাচন ও পররাষ্ট্রনীতি।',
    'civics-2nd',
    'humanities',
    'board_prep',
    ['mcq-college-civ2-1', 'mcq-hsc2-civ2-1', 'mcq-hsc2-civ2-2', 'mcq-hsc2-civ2-3', 'mcq-hsc2-civ2-4', 'mcq-hsc2-civ2-5'],
    12,
    0
  ),
  makeExam(
    'exam-hsc2-hum-combo-mega',
    'HSC ২য় বর্ষ মানবিক মেগা মডেল টেস্ট (ইতিহাস, ভূগোল, যুক্তি, সমাজ, মনোবিজ্ঞান)',
    'ইতিহাস ২য়, ইসলামের ইতিহাস ২য়, ভূগোল ২য়, যুক্তিবিদ্যা ২য়, সমাজবিজ্ঞান ২য় ও মনোবিজ্ঞান ২য় সমন্বিত।',
    'history-2nd',
    'humanities',
    'full_syllabus',
    [
      'mcq-hsc2-hist2-1', 'mcq-hsc2-hist2-2', 'mcq-hsc2-ihis2-1', 'mcq-hsc2-ihis2-2',
      'mcq-hsc2-geo2-1', 'mcq-hsc2-geo2-2', 'mcq-hsc2-log2-1', 'mcq-hsc2-log2-2',
      'mcq-hsc2-soc2-1', 'mcq-hsc2-soc2-2', 'mcq-hsc2-psy2-1', 'mcq-hsc2-psy2-2',
    ],
    20,
    0
  ),
  makeExam(
    'exam-hsc2-ict-final',
    'HSC ২য় বর্ষ ICT — চূড়ান্ত রিভিশন মডেল টেস্ট',
    'HSC বোর্ড পরীক্ষার জন্য ৬টি অধ্যায় থেকে বাছাইকৃত উচ্চ-গুরুত্বপূর্ণ MCQ।',
    'ict-hsc',
    'science',
    'revision',
    ['mcq-hsc2-ict-1', 'mcq-hsc2-ict-2', 'mcq-hsc2-ict-3', 'mcq-hsc2-ict-4'],
    10,
    0
  ),
];
