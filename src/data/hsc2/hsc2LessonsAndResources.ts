import type { FlashcardItem } from '../../types';
import type { SeedLessonItem, SeedLibraryResourceItem } from '../hscCurriculumPack';

/**
 * Class 12 / HSC 2nd Year (`hsc-2nd`) Complete Study Lessons, Formula/Revision Sheets & Flashcards.
 * Covers Compulsory (Bangla 2nd, English 2nd, ICT), Science (Physics 2nd, Chemistry 2nd,
 * Biology 2nd, Higher Math 2nd), Business Studies (Accounting 2nd, Business Org 2nd,
 * Finance 2nd, Production Mgmt 2nd), and Humanities (Economics 2nd, Civics 2nd, History 2nd,
 * Islamic History 2nd, Geography 2nd, Logic 2nd, Sociology 2nd, Psychology 2nd).
 */
export const HSC2_LESSONS_PACK: SeedLessonItem[] = [
  // ---- Compulsory ----
  {
    id: 'lesson-hsc2-ban2-1',
    subjectId: 'bangla-2nd',
    chapterId: 'ban2-ch-2',
    order: 1,
    titleBn: 'বাংলা বানানের নিয়ম (প্রমিত ও অ-তৎসম শব্দের বানান)',
    titleEn: 'Standard Bangla Spelling Rules (Tatsama & Non-Tatsama)',
    contentMarkdown: `## ১. প্রমিত বাংলা বানানের মূল নীতি
- **অ-তৎসম শব্দ:** সকল অতৎসম (দেশি, বিদেশি, তদ্ভব) শব্দে কেবল **ই-কার (ি)** ও **উ-কার (ু)** ব্যবহৃত হয়। যেমন: *বাড়ি, গাড়ি, ছুরি, মূলা নয় মুলা, পুঁথি নয় পুথি*।
- **রেফ-এর পর ব্যঞ্জনদ্বিত্ব:** আধুনিক নিয়মে রেফ-এর পর ব্যঞ্জনের দ্বিত্ব হয় না। যেমন: *কর্ম, ধর্ম, সূর্য, অর্জিত*।
- **ণ-ত্ব ও ষ-ত্ব বিধান:** কেবল **তৎসম (সংস্কৃত)** শব্দে ণ-ত্ব ও ষ-ত্ব বিধান প্রযোজ্য। বিদেশি শব্দে কখনো ‘ণ’ বা ‘ষ’ হয় না (যেমন: *কর্নেল, স্টেশন, ফটোস্ট্যাট*)।
- **বিদেশি শব্দে:** ‘স’ এবং ‘শ’-এর সঠিক ধ্বনি অনুযায়ী প্রয়োগ (যেমন: *পোস্ট, মাস্টার, স্টোর, শ্রেণি*)।

## ২. বোর্ড পরীক্ষায় প্রায়ই আসে এমন শুদ্ধ বানান
- সমীচীন, পিপীলিকা, মূর্ধন্য, সান্ত্বনা, শ্বশুর, দুরবস্থা, নিশীথিনী, মনঃকষ্ট, শ্রদ্ধাঞ্জলি, মুহূর্ত।`,
    keyPoints: [
      'অতৎসম শব্দে ী-কার ও ূ-কার নয়, সর্বদা ি-কার ও ু-কার হবে।',
      'রেফ-এর পর ব্যঞ্জনের দ্বিত্ব বর্জনীয়।',
      'অঞ্জলি, বাল্মীকি, মুহূর্ত, সমীচীন, শ্বশুর — প্রতিবছর বোর্ড পরীক্ষায় কমন।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-eng2-1',
    subjectId: 'english-2nd',
    chapterId: 'eng2-ch-5',
    order: 1,
    titleBn: 'মডিফায়ার (Pre-modifier ও Post-modifier) ও কানেক্টর',
    titleEn: 'HSC Modifiers & Sentence Connectors Mastery',
    contentMarkdown: `## ১. Pre-modifier (Noun-এর পূর্বে বসে)
- **Adjective:** a *diligent* student.
- **Determiner / Quantifier:** *many* books, *those* trees.
- **Noun Adjective:** *school* bus, *water* pollution.
- **Present Participle (V+ing):** a *flying* bird.
- **Past Participle (V3):** a *broken* chair.
- **Intensifier:** *very* honest, *extremely* careful.

## ২. Post-modifier (Noun বা Verb-এর পরে বসে)
- **Appositive:** Kazi Nazrul Islam, *our national poet*, wrote Bidrohi.
- **Infinitive Phrase (to + V1):** a chance *to win the match*.
- **Prepositional Phrase:** the boy *in the blue shirt*.
- **Relative Clause:** the student *who studies regularly*.

## ৩. উচ্চ-গুরুত্বের Connectors
- **ক্রম:** Firstly, Secondly, Moreover, Furthermore, Finally.
- **বৈপরীত্য:** However, Nevertheless, On the other hand, Although.
- **ফলাফল:** Therefore, Consequently, As a result, Thus.`,
    keyPoints: [
      'Pre-modifier সবসময় Noun-এর আগে এবং Post-modifier Noun/Verb-এর পরে বসে।',
      'Appositive সর্বদা দুটি কমার মধ্যে রেখে মূল Noun-এর পরিচয় দেয়।',
      'Connector বাছাই করার আগে পূর্ববর্তী ও পরবর্তী বাক্যের যৌক্তিক সম্পর্ক যাচাই করুন।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-ict-1',
    subjectId: 'ict-hsc',
    chapterId: 'ict-ch-6',
    order: 1,
    titleBn: 'ডেটাবেজ ম্যানেজমেন্ট সিস্টেম (RDBMS, Key ও SQL)',
    titleEn: 'Database Management System (Keys, Relations & SQL)',
    contentMarkdown: `## ১. মূল কী (Keys)
- **Primary Key:** টেবিলের প্রতিটি রেকর্ডকে অদ্বিতীয়ভাবে শনাক্ত করে; এতে NULL মান থাকতে পারে না।
- **Foreign Key:** একটি টেবিলের Primary Key যখন অন্য টেবিলে রেফারেন্স হিসেবে ব্যবহৃত হয়।
- **Composite Key:** একাধিক ফিল্ড একত্রে রেকর্ড শনাক্ত করলে।

## ২. টেবিল রিলেশনশিপ
- **One-to-One (1:1)**, **One-to-Many (1:M)**, **Many-to-Many (M:M)** (জাংশন টেবিল প্রয়োজন)।

## ৩. আবশ্যিক SQL কমান্ড
\`\`\`sql
SELECT name, gpa FROM students WHERE gpa >= 4.5 ORDER BY gpa DESC;
INSERT INTO students (id, name, gpa) VALUES (101, 'Rafi', 5.00);
UPDATE students SET gpa = 4.75 WHERE id = 101;
DELETE FROM students WHERE id = 101;
\`\`\``,
    keyPoints: [
      'Primary Key সর্বদা Unique ও Not Null।',
      'ডেটাবেজ কুয়েরিতে শর্ত দিতে WHERE এবং সাজাতে ORDER BY ব্যবহৃত হয়।',
    ],
    isPublished: true,
  },

  // ---- Science ----
  {
    id: 'lesson-hsc2-phy2-1',
    subjectId: 'physics-2nd',
    chapterId: 'phy2-ch-1',
    order: 1,
    titleBn: 'তাপগতিবিদ্যার প্রথম ও দ্বিতীয় সূত্র এবং কার্নো ইঞ্জিন',
    titleEn: 'Laws of Thermodynamics & Carnot Engine Efficiency',
    contentMarkdown: `## ১. তাপগতিবিদ্যার প্রথম সূত্র (শক্তির সংরক্ষণ)
**dQ = dU + dW**, যেখানে dW = P·dV।
- **সমোষ্ণ প্রক্রিয়া (dT = 0):** dU = 0 ⇒ dQ = dW = nRT ln(V₂/V₁)।
- **রুদ্ধতাপীয় প্রক্রিয়া (dQ = 0):** PV^γ = ধ্রুবক, TV^(γ−1) = ধ্রুবক; dU = −dW।
- **সমআয়তন প্রক্রিয়া (dV = 0):** dW = 0 ⇒ dQ = dU = nCᵥdT।

## ২. কার্নো ইঞ্জিনের দক্ষতা ও এন্ট্রপি
- **দক্ষতা:** η = (1 − T₂/T₁) × 100% (T₁ = উৎসের কেলভিন তাপমাত্রা, T₂ = গ্রাহকের কেলভিন তাপমাত্রা)।
- **এন্ট্রপি পরিবর্তন:** dS = dQ/T; প্রত্যাবর্তী প্রক্রিয়ায় মহাবিশ্বের ΔS = 0, অপ্রত্যাবর্তী প্রক্রিয়ায় ΔS > 0।`,
    keyPoints: [
      'কার্নো ইঞ্জিনের দক্ষতা কখনো ১০০% হতে পারে না কারণ T₂ = 0 K বাস্তবে অসম্ভব।',
      'সকল গাণিতিক সমস্যায় তাপমাত্রা অবশ্যই কেলভিন (K = °C + 273) এককে নিতে হবে।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-chem2-1',
    subjectId: 'chemistry-2nd',
    chapterId: 'chem2-ch-2',
    order: 1,
    titleBn: 'জৈব যৌগের কার্যকরী মূলক ও শনাক্তকারী বিক্রিয়া',
    titleEn: 'Functional Groups & Key Organic Identification Tests',
    contentMarkdown: `## ১. গুরুত্বপূর্ণ শনাক্তকারী পরীক্ষা (বোর্ড CQ/MCQ)
- **অ্যালকিন (>C=C<):** লালচে ব্রোমিন দ্রবণ (Br₂/CCl₄) ও গোলাপি ক্ষারীয় KMnO₄ (বেয়ার পরীক্ষা) বর্ণহীন করে।
- **অ্যালকাইন-১ (−C≡CH):** অ্যামোনিয়াক্যাল AgNO₃ এর সাথে সাদা এবং Cu₂Cl₂ এর সাথে লাল অধঃক্ষেপ দেয়।
- **অ্যালডিহাইড (−CHO):** টলেন বিকারকে **সিলভার দর্পণ** এবং ফেহলিং দ্রবণে **ইটের মতো লাল Cu₂O অধঃক্ষেপ** দেয়।
- **কিটোন (>C=O):** ২,৪-DNPH পরীক্ষায় হলুদ-কমলা অধঃক্ষেপ দেয় কিন্তু টলেন/ফেহলিং পরীক্ষায় সাড়া দেয় না।
- **কার্বক্সিলিক অ্যাসিড (−COOH):** NaHCO₃ দ্রবণে বুদবুদ আকারে CO₂ গ্যাস নির্গত করে।
- **ফেনল (−OH):** প্রশমন FeCl₃ দ্রবণে বেগুনি বর্ণ সৃষ্টি করে।`,
    keyPoints: [
      'লুকাস বিকারক (অনাদ্র ZnCl₂ + গাঢ় HCl) দ্বারা ১°, ২° ও ৩° অ্যালকোহল পার্থক্য করা হয়।',
      'আয়োডোফর্ম পরীক্ষা দেয় কেবল CH₃−CO− বা CH₃−CH(OH)− মূলকযুক্ত যৌগ।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-bio2-1',
    subjectId: 'biology-2nd',
    chapterId: 'bio2-ch-4',
    order: 1,
    titleBn: 'মানবদেহে রক্ত সংবহন ও হৃৎপিণ্ডের কার্ডিয়াক চক্র',
    titleEn: 'Human Blood Circulation & Cardiac Cycle',
    contentMarkdown: `## ১. কার্ডিয়াক চক্র (মোট সময় ০.৮ সেকেন্ড)
1. **অ্যাট্রিয়াল সিস্টোল:** ০.১ সেকেন্ড।
2. **অ্যাট্রিয়াল ডায়াস্টোল:** ০.৭ সেকেন্ড।
3. **ভেন্ট্রিকুলার সিস্টোল:** ০.৩ সেকেন্ড (প্রথম শব্দ **‘লাব’** — AV কপাটিকা বন্ধ)।
4. **ভেন্ট্রিকুলার ডায়াস্টোল:** ০.৫ সেকেন্ড (দ্বিতীয় শব্দ **‘ডাব’** — সেমিলুনার কপাটিকা বন্ধ)।

## ২. রক্তের গ্রুপ (ABO) ও Rh ফ্যাক্টর
- **সর্বজনীন দাতা:** O⁻ এবং **সর্বজনীন গ্রহীতা:** AB⁺।
- **পেসমেকার (SAN):** ডান অ্যাট্রিয়ামের প্রাচীরে অবস্থিত; হৃৎস্পন্দনের সূত্রপাত ঘটায়।`,
    keyPoints: [
      'স্বাভাবিক রক্তচাপ: সিস্টোলিক ১২০ mmHg / ডায়াস্টোলিক ৮০ mmHg।',
      'ধমনী সাধারণত O₂-সমৃদ্ধ রক্ত বহন করে (ব্যতিক্রম: পালমোনারি ধমনী)।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-math2-1',
    subjectId: 'higher-math-2nd',
    chapterId: 'math2-ch-3',
    order: 1,
    titleBn: 'জটিল সংখ্যা: মডুলাস, আর্গুমেন্ট ও ডি-ময়ভার উপপাদ্য',
    titleEn: 'Complex Numbers: Modulus, Argument & De Moivre Theorem',
    contentMarkdown: `## ১. মূল সূত্রাবলি (z = x + iy)
- **মডুলাস:** r = |z| = √(x² + y²)
- **মুখ্য আর্গুমেন্ট (θ ∈ (−π, π]):**
  - ১ম চতুর্ভাগ: tan⁻¹|y/x|
  - ২য় চতুর্ভাগ: π − tan⁻¹|y/x|
  - ৩য় চতুর্ভাগ: −π + tan⁻¹|y/x|
  - ৪র্থ চতুর্ভাগ: −tan⁻¹|y/x|
- **এককের ঘনমূল (1, ω, ω²):** ১ + ω + ω² = 0 এবং ω³ = 1।
- **পোলার আকার:** z = r(cos θ + i sin θ)।`,
    keyPoints: [
      'i¹ = i, i² = −1, i³ = −i, i⁴ = 1।',
      'দ্বিঘাত সমীকরণে একটি জটিল মূল a + ib হলে অপর মূল অবশ্যই a − ib হবে।',
    ],
    isPublished: true,
  },

  // ---- Business Studies ----
  {
    id: 'lesson-hsc2-acc2-1',
    subjectId: 'accounting-2nd',
    chapterId: 'acc2-ch-6',
    order: 1,
    titleBn: 'আর্থিক বিবরণী বিশ্লেষণ — প্রধান অনুপাতসমূহ',
    titleEn: 'Financial Statement Analysis — Core Ratio Formulas',
    contentMarkdown: `## ১. তারল্য অনুপাত (Liquidity Ratios)
- **চলতি অনুপাত:** চলতি সম্পদ ÷ চলতি দায় (আদর্শ মান **২ : ১**)।
- **ত্বরিৎ/অম্ল-পরীক্ষা অনুপাত:** (চলতি সম্পদ − মজুদ পণ্য − অগ্রিম খরচ) ÷ চলতি দায় (আদর্শ মান **১ : ১**)।

## ২. মুনাফা অর্জন ও সচ্ছলতা অনুপাত
- **মোট লাভ অনুপাত:** (মোট লাভ ÷ নিট বিক্রয়) × ১০০।
- **নিট লাভ অনুপাত:** (নিট লাভ ÷ নিট বিক্রয়) × ১০০।
- **দায়-মালিকানা অনুপাত:** বহিঃদায় ÷ মালিকানা স্বত্ব।
- **মজুদ আবর্তন অনুপাত:** বিক্রীত পণ্যের ব্যয় ÷ গড় মজুদ পণ্য।`,
    keyPoints: [
      'আদর্শ চলতি অনুপাত ২:১ এবং ত্বরিৎ অনুপাত ১:১।',
      'ত্বরিৎ সম্পদ নির্ণয়ে সমাপনী মজুদ ও অগ্রিম খরচ বাদ দিতে হয়।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-bus2-1',
    subjectId: 'business-org-2nd',
    chapterId: 'bus2-ch-2',
    order: 1,
    titleBn: 'হেনরি ফেয়লের ব্যবস্থাপনার ১৪টি নীতি (সংক্ষিপ্ত নোট)',
    titleEn: 'Henri Fayol’s 14 Principles of Management',
    contentMarkdown: `## গুরুত্বপূর্ণ নীতিসমূহ (বোর্ড CQ-তে সর্বাধিক আসে)
- **কার্যবিভাগ (Division of Work):** কাজ ছোট অংশে ভাগ করলে দক্ষতা বাড়ে।
- **আদেশের ঐক্য (Unity of Command):** একজন কর্মী কেবল একজন ঊর্ধ্বতনের কাছ থেকে আদেশ পাবেন।
- **নির্দেশনার ঐক্য (Unity of Direction):** একই উদ্দেশ্যের জন্য একটি পরিকল্পনা ও একজন প্রধান থাকবেন।
- **কর্তৃত্ব ও দায়িত্ব:** ক্ষমতার সমতা বজায় রাখা।
- **জোড়ামই শিকল (Scalar Chain):** ঊর্ধ্বতন থেকে অধস্তন পর্যন্ত যোগাযোগের সরলরেখা; জরুরি ক্ষেত্রে **গ্যাং প্ল্যাংক (Gang Plank)** ব্যবহৃত হয়।
- **একতাই বল (Esprit de Corps):** দলগত সংহতি ও সহযোগিতা।`,
    keyPoints: [
      'আধুনিক ব্যবস্থাপনার জনক: হেনরি ফেয়ল; বৈজ্ঞানিক ব্যবস্থাপনার জনক: এফ. ডব্লিউ. টেইলর।',
      'আদেশের ঐক্য ভঙ্গ হলে কর্মীর দ্বিধা ও শৃঙ্খলাহানি ঘটে।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-fin2-1',
    subjectId: 'finance-2nd',
    chapterId: 'fin2-ch-2',
    order: 1,
    titleBn: 'বাংলাদেশ ব্যাংক ও ঋণ নিয়ন্ত্রণ পদ্ধতি',
    titleEn: 'Central Bank (Bangladesh Bank) & Credit Control Tools',
    contentMarkdown: `## ১. পরিমাণগত ঋণ নিয়ন্ত্রণ পদ্ধতি
1. **ব্যাংক হার নীতি:** মুদ্রাস্ফীতি কমাতে ব্যাংক হার বাড়ানো হয়।
2. **খোলাবাজার নীতি:** সরকারি বন্ড/বিল ক্রয়-বিক্রয় করে তারল্য নিয়ন্ত্রণ।
3. **জমার হার পরিবর্তন (CRR ও SLR):** সংরক্ষিত নগদ জমার হার বাড়িয়ে ঋণ সৃষ্টি কমানো যায়।

## ২. গুণগত ঋণ নিয়ন্ত্রণ পদ্ধতি
- ঋণের বরাদ্দকরণ, মার্জিন পরিবর্তন, প্রত্যক্ষ ব্যবস্থা, নৈতিক প্ররোচনা ও প্রচার।`,
    keyPoints: [
      'বাংলাদেশ ব্যাংক প্রতিষ্ঠিত হয় ১৬ ডিসেম্বর ১৯৭১ (আদেশ: PO 127, 1972)।',
      'মুদ্রাস্ফীতি নিয়ন্ত্রণে বাংলাদেশ ব্যাংক ব্যাংক হার ও CRR বৃদ্ধি করে।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-pm2-1',
    subjectId: 'production-mgmt-2nd',
    chapterId: 'pm2-ch-1',
    order: 1,
    titleBn: 'বিপণন পরিচিতি ও বিপণন মিশ্রণ (4P / 7P)',
    titleEn: 'Marketing Fundamentals & Marketing Mix (4P / 7P)',
    contentMarkdown: `## ১. বিপণনের মূল কাজ
- বিনিময় কাজ (ক্রয়-বিক্রয়), বণ্টনমূলক কাজ (পরিবহন ও গুদামজাতকরণ) এবং সহায়ক কাজ (অর্থায়ন, ঝুঁকি গ্রহণ, প্রমিতকরণ, পর্যায়িতকরণ)।

## ২. বিপণন মিশ্রণ (McCarthy’s 4Ps)
- **Product (পণ্য)**, **Price (মূল্য)**, **Place (বণ্টন/স্থান)**, **Promotion (প্রসার)**। সেবা বিপণনে যুক্ত হয়: **People, Process, Physical Evidence**।`,
    keyPoints: [
      'ভোক্তা সন্তুষ্টি ও দীর্ঘমেয়াদি সম্পর্কই আধুনিক বিপণনের মূল লক্ষ্য।',
      'প্রমিতকরণ মানে মান নির্ধারণ, পর্যায়িতকরণ মানে মান অনুযায়ী শ্রেণিবিন্যাস।',
    ],
    isPublished: true,
  },

  // ---- Humanities ----
  {
    id: 'lesson-hsc2-eco2-1',
    subjectId: 'economics-2nd',
    chapterId: 'eco2-ch-1',
    order: 1,
    titleBn: 'বাংলাদেশের অর্থনীতির বৈশিষ্ট্য ও কৃষি-শিল্প খাতের কাঠামো',
    titleEn: 'Characteristics of Bangladesh Economy & Sectoral Structure',
    contentMarkdown: `## ১. প্রধান বৈশিষ্ট্যসমূহ
- উন্নয়নশীল ও দ্রুত রূপান্তরমান অর্থনীতি; সেবা ও শিল্প খাতের প্রবৃদ্ধি এবং প্রবাসী আয় (রেমিট্যান্স) ও তৈরি পোশাক (RMG) রপ্তানির ওপর বড় অবদান।
- **কৃষি খাত:** খাদ্য নিরাপত্তা ও গ্রামীণ কর্মসংস্থানে মূল ভিত্তি।
- **মানবসম্পদ:** জনসংখ্যাকে কারিগরি ও তথ্যপ্রযুক্তি শিক্ষায় দক্ষ করে জনসংখ্যাগত লভ্যাংশ (Demographic Dividend) অর্জন।`,
    keyPoints: [
      'রপ্তানি আয়ের প্রধান উৎস তৈরি পোশাক শিল্প (RMG)।',
      'কৃষিতে যান্ত্রিকীকরণ ও জলবায়ু-সহনশীল জাত উন্নয়ন উৎপাদনশীলতা বাড়ায়।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-civ2-1',
    subjectId: 'civics-2nd',
    chapterId: 'civ2-ch-2',
    order: 1,
    titleBn: '১৯৫২ সালের ভাষা আন্দোলন থেকে ১৯৭১-এর মুক্তিযুদ্ধ',
    titleEn: 'From 1952 Language Movement to 1971 Liberation War',
    contentMarkdown: `## ঐতিহাসিক ধারাবাহিকতা
- **১৯৫২:** রাষ্ট্রভাষা আন্দোলন — বাঙালি জাতীয়তাবাদের প্রথম চেতনা।
- **১৯৫৪:** যুক্তফ্রন্ট নির্বাচন — ২১ দফা কর্মসূচি।
- **১৯৬৬:** ৬ দফা আন্দোলন — ‘বাঙালির মুক্তির সনদ’।
- **১৯৬৯:** গণ-অভ্যুত্থান — ১১ দফা ও আগরতলা ষড়যন্ত্র মামলা প্রত্যাহার।
- **১৯৭০:** সাধারণ নির্বাচন — আওয়ামী লীগের নিরঙ্কুশ সংখ্যাগরিষ্ঠতা।
- **১৯৭১:** ২৫ মার্চের গণহত্যা, ২৬ মার্চ স্বাধীনতার ঘোষণা ও ১৬ ডিসেম্বর চূড়ান্ত বিজয়।`,
    keyPoints: [
      '১৯৬৬ সালের ৬ দফা ছিল স্বায়ত্তশাসন ও অর্থনৈতিক মুক্তির মূল ভিত্তি।',
      '১৭ এপ্রিল ১৯৭১ মেহেরপুরের বৈদ্যনাথতলায় মুজিবনগর সরকার শপথ নেয়।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-hist2-1',
    subjectId: 'history-2nd',
    chapterId: 'hist2-ch-2',
    order: 1,
    titleBn: 'ফরাসি বিপ্লব (১৭৮৯) ও শিল্প বিপ্লবের তাৎপর্য',
    titleEn: 'French Revolution (1789) & Industrial Revolution',
    contentMarkdown: `## ফরাসি বিপ্লবের মূল স্লোগান ও কারণ
- **স্লোগান:** সাম্য, মৈত্রী ও স্বাধীনতা (Liberty, Equality, Fraternity)।
- **কারণ:** তিনটি এস্টেটের বৈষম্য, রাজকীয় অর্থসংকট এবং রুশো, ভলতেয়ার ও মন্তেস্কুর দার্শনিক প্রভাব।
- **বাস্তিল দুর্গের পতন:** ১৪ জুলাই ১৭৮৯।`,
    keyPoints: [
      'ফরাসি বিপ্লব আধুনিক গণতন্ত্র ও মানবাধিকার ঘোষণার পথ প্রশস্ত করে।',
      'শিল্প বিপ্লব শুরু হয় অষ্টাদশ শতাব্দীতে ইংল্যান্ডে।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-ihis2-1',
    subjectId: 'islamic-history-2nd',
    chapterId: 'ihis2-ch-2',
    order: 1,
    titleBn: 'উপমহাদেশে মুঘল সাম্রাজ্যের প্রতিষ্ঠা ও আকবরের শাসননীতি',
    titleEn: 'Mughal Empire Foundation & Akbar’s Policies',
    contentMarkdown: `## মূল মাইলফলক
- **১৫২৬:** পানিপথের প্রথম যুদ্ধে বাবর ইব্রাহিম লোদিকে পরাজিত করে মুঘল সাম্রাজ্য প্রতিষ্ঠা করেন।
- **১৫৫৬:** পানিপথের দ্বিতীয় যুদ্ধে আকবরের বিজয়।
- **মনসবদারি প্রথা:** সামরিক ও বেসামরিক পদমর্যাদা নির্ধারণের প্রশাসনিক ব্যবস্থা।`,
    keyPoints: [
      'পানিপথের প্রথম যুদ্ধ ১৫২৬ এবং দ্বিতীয় যুদ্ধ ১৫৫৬ সালে সংঘটিত হয়।',
      'মুঘল স্থাপত্যের শ্রেষ্ঠ নিদর্শন তাজমহল (নির্মাতা সম্রাট শাহজাহান)।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-geo2-1',
    subjectId: 'geography-2nd',
    chapterId: 'geo2-ch-2',
    order: 1,
    titleBn: 'জনসংখ্যা বণ্টন ও অভিবাসনের নিয়ামকসমূহ',
    titleEn: 'Factors of Population Distribution & Migration',
    contentMarkdown: `## জনসংখ্যা ঘনত্ব ও অভিবাসন
- **প্রাকৃতিক নিয়ামক:** জলবায়ু, ভূপ্রকৃতি, মৃত্তিকা ও পানির প্রাপ্যতা।
- **আর্থ-সামাজিক নিয়ামক:** শিল্পায়ন, নগরায়ণ, যোগাযোগ ব্যবস্থা ও কর্মসংস্থান।
- **Push ও Pull Factor:** দুর্যোগ/বেকারত্ব = Push Factor; উন্নত শিক্ষা/চাকরি = Pull Factor।`,
    keyPoints: [
      'সমতল উর্বর বদ্বীপ ও নদী অববাহিকায় জনসংখ্যার ঘনত্ব সর্বাধিক।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-log2-1',
    subjectId: 'logic-2nd',
    chapterId: 'log2-ch-2',
    order: 1,
    titleBn: 'যৌক্তিক সংজ্ঞা ও তার নিয়মাবলি',
    titleEn: 'Logical Definition & Rules of Good Definition',
    contentMarkdown: `## যৌক্তিক সংজ্ঞার প্রধান নিয়ম
- আসন্নতম জাতি + বিভেদক লক্ষণ (Genus + Differentia) উল্লেখ করতে হবে।
- সংজ্ঞাটি স্পষ্ট হতে হবে; রূপক বা দুর্বোধ্য ভাষা পরিহার্য।
- **অতিব্যাপ্তি:** সংজ্ঞা যদি পদের চেয়ে বেশি বস্তুকে বোঝায়।
- **অব্যাপ্তি:** সংজ্ঞা যদি পদের চেয়ে কম বস্তুকে বোঝায়।
- **চক্রক সংজ্ঞা:** সংজ্ঞায়িত পদকে আবার সংজ্ঞার মধ্যে ব্যবহার করা।`,
    keyPoints: [
      '‘মানুষ হয় বুদ্ধিবৃত্তিসম্পন্ন জীব’ — এটি একটি সঠিক যৌক্তিক সংজ্ঞা।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-soc2-1',
    subjectId: 'sociology-2nd',
    chapterId: 'soc2-ch-2',
    order: 1,
    titleBn: 'বাংলাদেশের গ্রামীণ ও শহুরে সমাজের বৈশিষ্ট্য',
    titleEn: 'Rural vs Urban Society in Bangladesh',
    contentMarkdown: `## তুলনামূলক বৈশিষ্ট্য
- **গ্রামীণ সমাজ:** কৃষিভিত্তিক অর্থনীতি, প্রাথমিক সম্পর্ক (মুখোমুখি ও ঘনিষ্ঠ), যৌথ পরিবার প্রবণতা এবং অ-আনুষ্ঠানিক সামাজিক নিয়ন্ত্রণ।
- **শহুরে সমাজ:** শিল্প ও সেবাভিত্তিক অর্থনীতি, গৌণ সম্পর্ক, অণু পরিবার প্রবণতা এবং আনুষ্ঠানিক/আইনভিত্তিক সামাজিক নিয়ন্ত্রণ।`,
    keyPoints: [
      'নগরায়ণ ও শিক্ষার প্রসারে গ্রামীণ ও শহুরে সমাজের পার্থক্য দ্রুত হ্রাস পাচ্ছে।',
    ],
    isPublished: true,
  },
  {
    id: 'lesson-hsc2-psy2-1',
    subjectId: 'psychology-2nd',
    chapterId: 'psy2-ch-2',
    order: 1,
    titleBn: 'বুদ্ধি, বুদ্ধ্যঙ্ক (IQ) ও ব্যক্তিত্ব পরিমাপ',
    titleEn: 'Intelligence, IQ Calculation & Personality Assessment',
    contentMarkdown: `## বুদ্ধ্যঙ্ক (IQ) সূত্র
**IQ = (মানসিক বয়স ÷ প্রকৃত বয়স) × ১০০**
- উদাহরণ: মানসিক বয়স ১২ এবং প্রকৃত বয়স ১০ হলে IQ = (12/10) × 100 = **১২০**।
- স্বাভাবিক/গড় IQ পরিসীমা: **৯০ – ১০৯**।`,
    keyPoints: [
      'প্রথম বুদ্ধি অভীক্ষা তৈরি করেন আলফ্রেড বিনে ও থিওডোর সাইমন।',
      'ব্যক্তিত্ব পরিমাপের প্রক্ষেপণমূলক অভীক্ষা: রোরশাক ইংকব্লট ও TAT।',
    ],
    isPublished: true,
  },
];

export const HSC2_RESOURCES_PACK: SeedLibraryResourceItem[] = [
  {
    id: 'res-hsc2-phy2-sheet',
    subjectId: 'physics-2nd',
    chapterId: 'phy2-ch-1',
    resourceType: 'formula_sheet',
    titleBn: 'HSC পদার্থবিজ্ঞান ২য় পত্র — সম্পূর্ণ সূত্র শিট',
    titleEn: 'HSC Physics 2nd Paper — Complete Formula Sheet',
    summary: 'তাপগতিবিদ্যা, স্থির ও চল তড়িৎ, চুম্বকত্ব, আলোকবিজ্ঞান ও আধুনিক পদার্থবিজ্ঞানের সকল মূল সূত্র।',
    contentOrUrl: `# পদার্থবিজ্ঞান ২য় পত্র সূত্র সংকলন

## তাপগতিবিদ্যা
- dQ = dU + dW | η = (1 − T₂/T₁) × 100% | ΔS = dQ/T

## স্থির ও চল তড়িৎ
- F = k(q₁q₂)/r² | E = F/q | C = ε₀A/d | U = ½CV²
- V = IR | P = VI = I²R = V²/R | H = I²Rt

## তড়িৎচুম্বক ও আলো
- F = qvB sinθ | e = −N(dΦ/dt)
- অপবর্তন ও ব্যতিচার: Δx = λD/d (উজ্জ্বল ডোরার ব্যবধান)

## আধুনিক পদার্থবিজ্ঞান ও পরমাণু
- E = hf = hc/λ | Kmax = hf − Φ₀ | t = t₀ / √(1 − v²/c²)
- তেজস্ক্রিয়তা: N = N₀e^(−λt) | অর্ধায়ু T½ = 0.693/λ`,
    isPublished: true,
  },
  {
    id: 'res-hsc2-chem2-organic',
    subjectId: 'chemistry-2nd',
    chapterId: 'chem2-ch-2',
    resourceType: 'revision_sheet',
    titleBn: 'রসায়ন ২য় পত্র — জৈব বিক্রিয়া ও রূপান্তর চার্ট',
    titleEn: 'Chemistry 2nd Paper — Organic Reactions & Conversion Map',
    summary: 'অ্যালকিন, অ্যালকাইন, অ্যালকোহল, অ্যালডিহাইড, কিটোন ও অ্যারোমেটিক যৌগের বোর্ড-কমন বিক্রিয়া।',
    contentOrUrl: `# জৈব রসায়ন দ্রুত রূপান্তর চার্ট

- অ্যালকিন + H₂ (Ni, 150°C) → অ্যালকেন
- অ্যালকিন + HBr → অ্যালকাইল হ্যালাইড (মারকনিকভ নিয়ম; পারক্সাইড থাকলে বিপরীত)
- অ্যালকোহল (১°) + [O] (K₂Cr₂O₇/H₂SO₄) → অ্যালডিহাইড → কার্বক্সিলিক অ্যাসিড
- অ্যালকোহল (২°) + [O] → কিটোন
- বেনজিন + CH₃Cl (অনাদ্র AlCl₃) → টলুইন (ফ্রিডেল-ক্রাফটস অ্যালকাইলেশন)
- ফেনল + Br₂/H₂O → ২,৪,৬-ট্রাইব্রোমোফেনল (সাদা অধঃক্ষেপ)
- টলেন বিকারক পরীক্ষা: −CHO → সিলভার দর্পণ (Ag)`,
    isPublished: true,
  },
  {
    id: 'res-hsc2-math2-formulas',
    subjectId: 'higher-math-2nd',
    chapterId: 'math2-ch-6',
    resourceType: 'formula_sheet',
    titleBn: 'উচ্চতর গণিত ২য় পত্র — কনিক, স্থিতিবিদ্যা ও সম্ভাবনা সূত্র',
    titleEn: 'Higher Math 2nd Paper — Conics, Statics & Probability Sheet',
    summary: 'জটিল সংখ্যা, বহুপদী, কনিক, বিপরীত ত্রিকোণমিতি, স্থিতিবিদ্যা, গতিবিদ্যা ও সম্ভাবনার ফর্মুলা।',
    contentOrUrl: `# উচ্চতর গণিত ২য় পত্র ফর্মুলা শিট

## বহুপদী (ax² + bx + c = 0)
- মূলদ্বয়ের যোগফল: α + β = −b/a | গুণফল: αβ = c/a
- নিশ্চায়ক: D = b² − 4ac

## কনিক (উৎকেন্দ্রিকতা e)
- পরাবৃত্ত: e = 1 (y² = 4ax)
- উপবৃত্ত: 0 < e < 1 (x²/a² + y²/b² = 1, b² = a²(1−e²))
- অধিবৃত্ত: e > 1 (x²/a² − y²/b² = 1, b² = a²(e²−1))

## স্থিতিবিদ্যা ও গতিবিদ্যা
- লামির উপপাদ্য: P/sinα = Q/sinβ = R/sinγ
- প্রাসের পাল্লা: R = (u² sin2α)/g | সর্বোচ্চ উচ্চতা: H = (u² sin²α)/(2g)

## সম্ভাবনা
- P(A ∪ B) = P(A) + P(B) − P(A ∩ B)
- শর্তাধীন সম্ভাবনা: P(A|B) = P(A ∩ B) / P(B)`,
    isPublished: true,
  },
  {
    id: 'res-hsc2-acc2-ratios',
    subjectId: 'accounting-2nd',
    chapterId: 'acc2-ch-6',
    resourceType: 'formula_sheet',
    titleBn: 'হিসাববিজ্ঞান ২য় পত্র — অনুপাত, উৎপাদন ব্যয় ও নগদ প্রবাহ গাইড',
    titleEn: 'Accounting 2nd Paper — Ratios, Cost Sheet & Cash Flow Guide',
    summary: 'চলতি/ত্বরিৎ অনুপাত, সমচ্ছেদ বিন্দু (BEP), এবং FIFO/LIFO-এর দ্রুত সূত্রাবলি।',
    contentOrUrl: `# হিসাববিজ্ঞান ২য় পত্র দ্রুত সূত্রাবলি

- চলতি অনুপাত = চলতি সম্পদ ÷ চলতি দায় (আদর্শ ২:১)
- ত্বরিৎ অনুপাত = (চলতি সম্পদ − মজুদ − অগ্রিম) ÷ চলতি দায় (আদর্শ ১:১)
- দত্তাংশ (CM) = বিক্রয়মূল্য − পরিবর্তনশীল ব্যয়
- সমচ্ছেদ বিন্দু (একক) = স্থায়ী ব্যয় ÷ একক প্রতি দত্তাংশ
- মুখ্য ব্যয় = ব্যবহৃত কাঁচামাল + প্রত্যক্ষ মজুরি + অন্যান্য প্রত্যক্ষ খরচ
- উৎপাদন ব্যয় = মুখ্য ব্যয় + কারখানা উপরি ব্যয়`,
    isPublished: true,
  },
  {
    id: 'res-hsc2-bangla2-grammar',
    subjectId: 'bangla-2nd',
    chapterId: 'ban2-ch-2',
    resourceType: 'revision_sheet',
    titleBn: 'বাংলা ২য় পত্র — বানান, সমাস, উপসর্গ ও নির্মিতি চেকলিস্ট',
    titleEn: 'Bangla 2nd Paper — Grammar & Composition Revision Checklist',
    summary: 'HSC বোর্ড পরীক্ষায় বাংলা ২য় পত্রে সর্বোচ্চ নম্বর তোলার সংক্ষিপ্ত প্রস্তুতি তালিকা।',
    contentOrUrl: `# বাংলা ২য় পত্র রিভিশন চেকলিস্ট

## ব্যাকরণ (৩০ নম্বর)
1. বাংলা উচ্চারণের নিয়ম (অ-ধ্বনি ও এ-ধ্বনির সংবৃত/বিবৃত উচ্চারণ)
2. প্রমিত বাংলা বানানের নিয়ম ও অশুদ্ধ বাক্য শুদ্ধিকরণ
3. ব্যাকরণিক শব্দশ্রেণি (বিশেষ্য, বিশেষণ, ক্রিয়া, আবেগ, যোজক)
4. উপসর্গ, প্রত্যয় ও সমাস
5. বাক্য রূপান্তর (সরল, জটিল, যৌগিক; অস্তিবাচক/নেতিবাচক)

## নির্মিতি (৭০ নম্বর)
- পারিভাষিক শব্দ / অনুবাদ, দিনলিপি / প্রতিবেদন, বৈদ্যুতিন চিঠি / আবেদনপত্র, সারাংশ / ভাবসম্প্রসারণ, সংলাপ / খুদে গল্প, প্রবন্ধ রচনা।`,
    isPublished: true,
  },
  {
    id: 'res-hsc2-english2-sheet',
    subjectId: 'english-2nd',
    chapterId: 'eng2-ch-5',
    resourceType: 'revision_sheet',
    titleBn: 'HSC English 2nd Paper — Grammar Cheat Sheet (12 Items)',
    titleEn: 'HSC English 2nd Paper — Complete Grammar Cheat Sheet',
    summary: 'Prepositions, special phrases, completing sentences, modifiers, narration & connectors quick rules.',
    contentOrUrl: `# HSC English 2nd Paper Quick Rules

1. **Lest:** clause + lest + subject + should/might + V1
2. **It is high time + subject:** always takes V2 (past simple)
3. **Look forward to / With a view to / Used to (adj):** always takes V+ing
4. **3rd Conditional:** If + Past Perfect → would/could/might have + V3
5. **No sooner had ... than / Hardly had ... when:** followed by past simple
6. **Would rather ... than:** takes bare infinitive (V1)`,
    isPublished: true,
  },
  {
    id: 'res-hsc2-study-plan',
    subjectId: 'ict-hsc',
    chapterId: 'ict-ch-6',
    resourceType: 'syllabus',
    titleBn: 'HSC ২য় বর্ষ — ৯০ দিনের পূর্ণাঙ্গ বোর্ড প্রস্তুতি রোডম্যাপ',
    titleEn: 'HSC 2nd Year — 90-Day Final Board Preparation Roadmap',
    summary: 'কলেজ টেস্ট, প্রি-টেস্ট ও চূড়ান্ত HSC পরীক্ষার আগে সপ্তাহভিত্তিক রিভিশন ও মডেল টেস্ট পরিকল্পনা।',
    contentOrUrl: `# HSC ২য় বর্ষ ৯০ দিনের রিভিশন রোডম্যাপ

## দিন ১–৩০: সিলেবাস সমাপ্তি ও নোট গুছানো
- প্রতিদিন আবশ্যিক ১টি (বাংলা/ইংরেজি/ICT) + বিভাগীয় ২টি মূল বিষয়।
- প্রতি সপ্তাহে প্রতিটি বিষয়ের কমপক্ষে ২টি অধ্যায়ের MCQ ও CQ শেষ করা।

## দিন ৩১–৬০: বোর্ড প্রশ্ন বিশ্লেষণ (১০ বছরের)
- ২০১৫–২০২৪ বোর্ড প্রশ্ন অধ্যায়ভিত্তিক সমাধান।
- দুর্বল অধ্যায়গুলো বুকমার্ক ও মিস্টেক নোটে সংরক্ষণ।

## দিন ৬১–৯০: পূর্ণাঙ্গ মডেল টেস্ট ও রাইটিং স্পিড
- সপ্তাহে ৩টি ঘড়ি ধরে পূর্ণাঙ্গ মডেল টেস্ট (MCQ ২৫/৩০ মিনিট + CQ ২ ঘণ্টা ১০/৩০ মিনিট)।
- ইংরেজি ১ম/২য় পত্র ও বাংলা নির্মিতির টাইম ম্যানেজমেন্ট চর্চা।`,
    isPublished: true,
  },
];

export const HSC2_FLASHCARDS_PACK: FlashcardItem[] = [
  { id: 'fc-hsc2-phy-1', subjectId: 'physics-2nd', classId: 'hsc-2nd', subjectLabelBn: 'পদার্থবিজ্ঞান ২য়', subjectLabelEn: 'Physics 2nd', topicBn: 'তাপগতিবিদ্যা', topicEn: 'Thermodynamics', front: 'কার্নো ইঞ্জিনের দক্ষতার সূত্র কী?', back: 'η = (1 − T₂ / T₁) × 100%, যেখানে T₁ ও T₂ কেলভিন এককে।', tipBn: 'তাপমাত্রা অবশ্যই °C থেকে K-এ (+273) রূপান্তর করবেন।', tipEn: 'Always convert temperatures to Kelvin (+273).' },
  { id: 'fc-hsc2-phy-2', subjectId: 'physics-2nd', classId: 'hsc-2nd', subjectLabelBn: 'পদার্থবিজ্ঞান ২য়', subjectLabelEn: 'Physics 2nd', topicBn: 'আধুনিক পদার্থবিজ্ঞান', topicEn: 'Modern Physics', front: 'আইনস্টাইনের আলোক-তড়িৎ সমীকরণটি লেখো।', back: 'hf = Φ₀ + Kmax = Φ₀ + ½mv²max', tipBn: 'Φ₀ = কার্য অপেক্ষক = hf₀।', tipEn: 'Φ₀ is the work function of the metal.' },
  { id: 'fc-hsc2-chem-1', subjectId: 'chemistry-2nd', classId: 'hsc-2nd', subjectLabelBn: 'রসায়ন ২য়', subjectLabelEn: 'Chemistry 2nd', topicBn: 'জৈব রসায়ন', topicEn: 'Organic Chemistry', front: 'অ্যালডিহাইড শনাক্তকরণে কোন দুটি বিকারক ব্যবহৃত হয়?', back: 'টলেন বিকারক (সিলভার দর্পণ) ও ফেহলিং দ্রবণ (লাল Cu₂O অধঃক্ষেপ)।', tipBn: 'কিটোন এই দুই পরীক্ষায় সাড়া দেয় না।' },
  { id: 'fc-hsc2-chem-2', subjectId: 'chemistry-2nd', classId: 'hsc-2nd', subjectLabelBn: 'রসায়ন ২য়', subjectLabelEn: 'Chemistry 2nd', topicBn: 'পরিমাণগত রসায়ন', topicEn: 'Quantitative Chem', front: 'বিয়ার-ল্যাম্বার্ট সূত্রটি কী?', back: 'A = εcl (শোষণমাত্রা ঘনমাত্রা ও পথদৈর্ঘ্যের সমানুপাতিক)।' },
  { id: 'fc-hsc2-bio-1', subjectId: 'biology-2nd', classId: 'hsc-2nd', subjectLabelBn: 'জীববিজ্ঞান ২য়', subjectLabelEn: 'Biology 2nd', topicBn: 'রক্ত সংবহন', topicEn: 'Blood Circulation', front: 'মানব হৃৎপিণ্ডের একটি কার্ডিয়াক চক্রের স্থায়িত্ব কত?', back: '০.৮ সেকেন্ড (অ্যাট্রিয়াল সিস্টোল ০.১s + ভেন্ট্রিকুলার সিস্টোল ০.৩s + যৌথ ডায়াস্টোল ০.৪s)।' },
  { id: 'fc-hsc2-math-1', subjectId: 'higher-math-2nd', classId: 'hsc-2nd', subjectLabelBn: 'উচ্চতর গণিত ২য়', subjectLabelEn: 'Higher Math 2nd', topicBn: 'কনিক', topicEn: 'Conics', front: 'পরাবৃত্ত, উপবৃত্ত ও অধিবৃত্তের উৎকেন্দ্রিকতা (e) কত?', back: 'পরাবৃত্ত: e = 1 | উপবৃত্ত: 0 < e < 1 | অধিবৃত্ত: e > 1।' },
  { id: 'fc-hsc2-acc-1', subjectId: 'accounting-2nd', classId: 'hsc-2nd', subjectLabelBn: 'হিসাববিজ্ঞান ২য়', subjectLabelEn: 'Accounting 2nd', topicBn: 'অনুপাত বিশ্লেষণ', topicEn: 'Ratio Analysis', front: 'আদর্শ চলতি অনুপাত ও ত্বরিৎ অনুপাত কত?', back: 'চলতি অনুপাত ২:১ এবং ত্বরিৎ/অম্ল-পরীক্ষা অনুপাত ১:১।' },
  { id: 'fc-hsc2-bus-1', subjectId: 'business-org-2nd', classId: 'hsc-2nd', subjectLabelBn: 'ব্যবসায় সংগঠন ২য়', subjectLabelEn: 'Business Org 2nd', topicBn: 'ব্যবস্থাপনার নীতি', topicEn: 'Management Principles', front: '‘গ্যাং প্ল্যাংক’ (Gang Plank) ধারণাটি কোন নীতির অংশ?', back: 'হেনরি ফেয়লের জোড়ামই শিকল (Scalar Chain) নীতির জরুরি ব্যতিক্রম।' },
  { id: 'fc-hsc2-fin-1', subjectId: 'finance-2nd', classId: 'hsc-2nd', subjectLabelBn: 'ফিন্যান্স ২য়', subjectLabelEn: 'Finance 2nd', topicBn: 'কেন্দ্রীয় ব্যাংক', topicEn: 'Central Bank', front: 'মুদ্রাস্ফীতি নিয়ন্ত্রণে কেন্দ্রীয় ব্যাংক ব্যাংক হার কী করে?', back: 'ব্যাংক হার বৃদ্ধি করে (যাতে বাণিজ্যিক ঋণ ব্যয়বহুল হয়ে অর্থপ্রবাহ কমে)।' },
  { id: 'fc-hsc2-eco-1', subjectId: 'economics-2nd', classId: 'hsc-2nd', subjectLabelBn: 'অর্থনীতি ২য়', subjectLabelEn: 'Economics 2nd', topicBn: 'বাংলাদেশের শিল্প', topicEn: 'Industry', front: 'বাংলাদেশের রপ্তানি আয়ের একক বৃহত্তম খাত কোনটি?', back: 'তৈরি পোশাক শিল্প (RMG)।' },
  { id: 'fc-hsc2-civ-1', subjectId: 'civics-2nd', classId: 'hsc-2nd', subjectLabelBn: 'পৌরনীতি ২য়', subjectLabelEn: 'Civics 2nd', topicBn: 'মুক্তিযুদ্ধের ইতিহাস', topicEn: 'Liberation History', front: '‘বাঙালির মুক্তির সনদ’ হিসেবে কোন কর্মসূচি পরিচিত?', back: '১৯৬৬ সালের ঐতিহাসিক ৬ দফা কর্মসূচি।' },
  { id: 'fc-hsc2-ban-1', subjectId: 'bangla-2nd', classId: 'hsc-2nd', subjectLabelBn: 'বাংলা ২য়', subjectLabelEn: 'Bangla 2nd', topicBn: 'বাংলা বানান', topicEn: 'Bangla Spelling', front: 'অতৎসম শব্দে কোন ই-কার ও উ-কার বসে?', back: 'সর্বদা হ্রস্ব ই-কার (ি) ও হ্রস্ব উ-কার (ু)।' },
  { id: 'fc-hsc2-eng-1', subjectId: 'english-2nd', classId: 'hsc-2nd', subjectLabelBn: 'English 2nd', subjectLabelEn: 'English 2nd', topicBn: 'Right Form of Verbs', topicEn: 'Right Form of Verbs', front: '“It is high time we ___” — কোন Verb form বসে?', back: 'Past Indefinite (V2), যেমন: changed, started।' },
  { id: 'fc-hsc2-ict-1', subjectId: 'ict-hsc', classId: 'hsc-2nd', subjectLabelBn: 'ICT', subjectLabelEn: 'ICT', topicBn: 'ডেটাবেজ', topicEn: 'Database', front: 'Primary Key-এর প্রধান দুটি বৈশিষ্ট্য কী?', back: 'Unique (অদ্বিতীয়) এবং Not Null (ফাঁকা হতে পারবে না)।' },
  { id: 'fc-hsc2-psy-1', subjectId: 'psychology-2nd', classId: 'hsc-2nd', subjectLabelBn: 'মনোবিজ্ঞান ২য়', subjectLabelEn: 'Psychology 2nd', topicBn: 'বুদ্ধি', topicEn: 'Intelligence', front: 'বুদ্ধ্যঙ্ক (IQ) নির্ণয়ের সূত্র কী?', back: 'IQ = (মানসিক বয়স ÷ প্রকৃত বয়স) × ১০০।' },
];
