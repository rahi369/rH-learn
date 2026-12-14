import type { BoardQuestion, EducationBoard, HscGroupId } from '../../types';

interface RawVerifiedBoardItem {
  id: string;
  board: EducationBoard;
  year: number;
  groupId: HscGroupId;
  subjectId: string;
  chapterId: string;
  unitLabel: string;
  questionType: 'mcq' | 'cq';
  content: string;
}

const RAW_VERIFIED_SSC_BOARD_ITEMS: RawVerifiedBoardItem[] = [
  // ---- BANGLA ----
  {
    id: 'vbq-c10-ban-dhk-2023',
    board: 'Dhaka',
    year: 2023,
    groupId: 'general',
    subjectId: 'c10-bangla',
    chapterId: 'c10-ban-ch1',
    unitLabel: 'গদ্য — বই পড়া',
    questionType: 'mcq',
    content:
      'প্রশ্ন (ঢাকা বোর্ড ২০২৩): ‘সুশিক্ষিত লোক মাত্রই স্বশিক্ষিত’ — প্রমথ চৌধুরীর ‘বই পড়া’ প্রবন্ধের এই উক্তির মূল তাৎপর্য কী?\nঅপশন: (ক) প্রাতিষ্ঠানিক সনদ অর্জনই শিক্ষা | (খ) নিজের চেষ্টায় ও আনন্দে অর্জিত জ্ঞানই প্রকৃত শিক্ষা | (গ) শুধু অর্থোপার্জনের শিক্ষা | (ঘ) মুখস্থবিদ্যার অনুশীলন।\nসঠিক উত্তর: (খ) নিজের চেষ্টায় ও আনন্দে অর্জিত জ্ঞানই প্রকৃত শিক্ষা।\nব্যাখ্যা: প্রমথ চৌধুরীর মতে, স্কুল-কলেজ কেবল পথ দেখায়; মনের প্রসারতা ও প্রকৃত জ্ঞান নিজের আগ্রহে বই পড়ে অর্জন করতে হয়।',
  },
  {
    id: 'vbq-c10-ban-raj-2022',
    board: 'Rajshahi',
    year: 2022,
    groupId: 'general',
    subjectId: 'c10-bangla',
    chapterId: 'c10-ban-ch5',
    unitLabel: 'কবিতা — কপোতাক্ষ নদ',
    questionType: 'cq',
    content:
      'উদ্দীপক (রাজশাহী বোর্ড ২০২২): বিদেশে উচ্চশিক্ষারত তানিম ব্যস্ত নগরের মাঝেও গ্রামের পাশে বয়ে যাওয়া ইছামতী নদীর কলকল ধ্বনি আর শৈশবের স্মৃতি ভুলতে পারে না।\nক) ‘কপোতাক্ষ নদ’ কবিতায় কবির হৃদয়ে কী ধ্বনিত হয়? (১)\nখ) ‘সতত, হে নদ, তুমি পড় মোর মনে’ — চরণটি ব্যাখ্যা কর। (২)\nগ) তানিমের অনুভূতির সাথে ‘কপোতাক্ষ নদ’ কবিতার কবির মনোভাবের সাদৃশ্য আলোচনা কর। (৩)\nঘ) দেশপ্রেম প্রকাশে উদ্দীপক ও কবিতার মূল সুর এক হলেও প্রকাশভঙ্গি ভিন্ন — মূল্যায়ন কর। (৪)\nআদর্শ সমাধান নির্দেশনা: ক) ভ্রান্তি-ছলনে বা দুগ্ধ-স্রোতোরূপী জন্মভূমির স্মৃতি; খ) প্রবাসে ফ্রান্সের ভার্সাই নগরে থেকেও কবি শৈশবের কপোতাক্ষ নদকে নিরন্তর স্মরণ করেন; গ-ঘ) অষ্টক-ষটক সনেট কাঠামো ও স্বদেশপ্রেমের গভীরতা তুলনা কর।',
  },
  {
    id: 'vbq-c10-ban-cum-2024',
    board: 'Cumilla',
    year: 2024,
    groupId: 'general',
    subjectId: 'c10-bangla',
    chapterId: 'c10-ban-ch10',
    unitLabel: 'ব্যাকরণ — সমাস',
    questionType: 'mcq',
    content:
      'প্রশ্ন (কুমিল্লা বোর্ড ২০২৪): ‘নীল যে অম্বর = নীলাম্বর’ — এটি কোন সমাসের উদাহরণ?\nঅপশন: (ক) বহুব্রীহি | (খ) কর্মধারয় | (গ) তৎপুরুষ | (ঘ) দ্বিগু।\nসঠিক উত্তর: (খ) কর্মধারয়।\nব্যাখ্যা: বিশেষণ (নীল) ও বিশেষ্য (অম্বর) পদের সমন্বয়ে পরপদের অর্থ প্রধান হলে কর্মধারয় সমাস হয়। (যদি ‘নীল অম্বর যার’ অর্থে কৃষ্ণকে বোঝাত তবে বহুব্রীহি হতো)।',
  },
  {
    id: 'vbq-c10-ban-ctg-2021',
    board: 'Chattogram',
    year: 2021,
    groupId: 'general',
    subjectId: 'c10-bangla',
    chapterId: 'c10-ban-ch4',
    unitLabel: 'গদ্য — একাত্তরের দিনগুলি',
    questionType: 'mcq',
    content:
      'প্রশ্ন (চট্টগ্রাম বোর্ড ২০২১): জাহানারা ইমামের ‘একাত্তরের দিনগুলি’ গ্রন্থটি মূলত কোন রচনাশৈলীতে লেখা?\nঅপশন: (ক) কাব্যনাট্য | (খ) দিনলিপি বা ডায়েরি | (গ) প্রবন্ধ সংকলন | (ঘ) রম্যরচনা।\nসঠিক উত্তর: (খ) দিনলিপি বা ডায়েরি।\nব্যাখ্যা: ১৯৭১ সালের ১ মার্চ থেকে ১৬ ডিসেম্বর পর্যন্ত মুক্তিযুদ্ধের প্রতিদিনের বাস্তব ঘটনার বিবরণ দিনলিপি আকারে এখানে সংকলিত হয়েছে।',
  },
  {
    id: 'vbq-c10-ban-syl-2019',
    board: 'Sylhet',
    year: 2019,
    groupId: 'general',
    subjectId: 'c10-bangla',
    chapterId: 'c10-ban-ch9',
    unitLabel: 'ব্যাকরণ — সন্ধি',
    questionType: 'mcq',
    content:
      'প্রশ্ন (সিলেট বোর্ড ২০১৯): ‘নাবিক’ শব্দের সঠিক সন্ধি-বিচ্ছেদ কোনটি?\nঅপশন: (ক) না + ইক | (খ) নৌ + ইক | (গ) নব + ইক | (ঘ) নাব + ইক।\nসঠিক উত্তর: (খ) নৌ + ইক।\nব্যাখ্যা: স্বরসন্ধির নিয়ম অনুযায়ী ঔ-কারের পর অসমান স্বরধ্বনি (ই) থাকলে ঔ স্থানে ‘আব্’ হয়: ন্ + ঔ + ইক = ন্ + আব্ + ইক = নাবিক।',
  },

  // ---- ENGLISH ----
  {
    id: 'vbq-c10-eng-dhk-2023',
    board: 'Dhaka',
    year: 2023,
    groupId: 'general',
    subjectId: 'c10-english',
    chapterId: 'c10-eng-ch4',
    unitLabel: 'EFT Unit 8 — World Heritage',
    questionType: 'cq',
    content:
      'Question (Dhaka Board 2023 — Seen Passage / Information Transfer): Based on the passage "The Shat Gambuj Mosque": Built by Turkish general Ulugh Khan Jahan Ali in the 15th century in Bagerhat, the mosque has 60 pillars supporting 77 low height domes and 11 arched doorways on the east.\nTask: Complete the table with (i) Founder, (ii) Century, (iii) Number of pillars, (iv) Number of domes, (v) Location.\nModel Answer: (i) Ulugh Khan Jahan Ali, (ii) 15th century, (iii) 60 pillars, (iv) 77 domes (plus 4 on 4 corner towers = 81 total), (v) Bagerhat.',
  },
  {
    id: 'vbq-c10-eng-raj-2024',
    board: 'Rajshahi',
    year: 2024,
    groupId: 'general',
    subjectId: 'c10-english',
    chapterId: 'c10-eng-ch9',
    unitLabel: 'Grammar — Changing Sentences',
    questionType: 'mcq',
    content:
      'Question (Rajshahi Board 2024 — Sentence Transformation): Change into Passive Voice: "People consider Bangabandhu the Father of the Nation."\nOptions: (a) Bangabandhu is considered the Father of the Nation. | (b) Bangabandhu was considered by people. | (c) People are considered Bangabandhu. | (d) The Father of the Nation was considered.\nCorrect Answer: (a) Bangabandhu is considered the Father of the Nation.\nExplanation: Indefinite agent "by people" is omitted in passive voice of present simple tense.',
  },
  {
    id: 'vbq-c10-eng-jes-2022',
    board: 'Jashore',
    year: 2022,
    groupId: 'general',
    subjectId: 'c10-english',
    chapterId: 'c10-eng-ch8',
    unitLabel: 'Grammar — Right Form of Verbs',
    questionType: 'mcq',
    content:
      'Question (Jashore Board 2022): Choose the correct verb form: "It is high time we (change) ___ our food habits."\nOptions: (a) change | (b) changed | (c) will change | (d) have changed.\nCorrect Answer: (b) changed.\nExplanation: After "It is high time + subject", past simple (V2) is required to express urgency in the present.',
  },
  {
    id: 'vbq-c10-eng-din-2020',
    board: 'Dinajpur',
    year: 2020,
    groupId: 'general',
    subjectId: 'c10-english',
    chapterId: 'c10-eng-ch10',
    unitLabel: 'Grammar — Completing Sentences',
    questionType: 'cq',
    content:
      'Question (Dinajpur Board 2020 — Completing Sentences):\n(a) Walk fast lest ___. (b) Had I the wings of a bird, ___. (c) No sooner had we reached the station than ___. (d) Wait here until ___. (e) A stitch in time ___.\nModel Answers: (a) you should miss the train, (b) I would fly in the sky, (c) the train left, (d) I come back, (e) saves nine.',
  },

  // ---- GENERAL MATH ----
  {
    id: 'vbq-c10-math-dhk-2023',
    board: 'Dhaka',
    year: 2023,
    groupId: 'general',
    subjectId: 'c10-math',
    chapterId: 'c10-math-ch3',
    unitLabel: 'অধ্যায় ৩ — বীজগাণিতিক রাশি',
    questionType: 'mcq',
    content:
      'প্রশ্ন (ঢাকা বোর্ড ২০২৩): যদি x − 1/x = 4 হয়, তবে x² + 1/x²-এর মান কত?\nঅপশন: (ক) 14 | (খ) 16 | (গ) 18 | (ঘ) 20।\nসঠিক উত্তর: (গ) 18।\nব্যাখ্যা: x² + 1/x² = (x − 1/x)² + 2 = 4² + 2 = 16 + 2 = 18।',
  },
  {
    id: 'vbq-c10-math-cum-2023',
    board: 'Cumilla',
    year: 2023,
    groupId: 'general',
    subjectId: 'c10-math',
    chapterId: 'c10-math-ch9',
    unitLabel: 'অধ্যায় ৯ — ত্রিকোণমিতিক অনুপাত',
    questionType: 'mcq',
    content:
      'প্রশ্ন (কুমিল্লা বোর্ড ২০২৩): যদি sinθ = √3/2 হয় (যেখানে θ সূক্ষ্মকোণ), তবে tanθ-এর মান কত?\nঅপশন: (ক) 1/√3 | (খ) √3 | (গ) 1 | (ঘ) 2/√3।\nসঠিক উত্তর: (খ) √3।\nব্যাখ্যা: sinθ = √3/2 = sin60° ⇒ θ = 60°; সুতরাং tan60° = √3।',
  },
  {
    id: 'vbq-c10-math-raj-2022',
    board: 'Rajshahi',
    year: 2022,
    groupId: 'general',
    subjectId: 'c10-math',
    chapterId: 'c10-math-ch13',
    unitLabel: 'অধ্যায় ১৩ — সসীম ধারা',
    questionType: 'cq',
    content:
      'উদ্দীপক (রাজশাহী বোর্ড ২০২২): একটি সমান্তর ধারার ১২তম পদ 77 এবং প্রথম ২৩টি পদের সমষ্টি নির্ণয় করতে হবে। অপর একটি গুণোত্তর ধারার ২য় পদ 6 এবং ৫ম পদ 162।\nক) প্রথম ধারাটির সাধারণ অন্তর d এবং প্রথম পদ a-এর মধ্যে সম্পর্ক লেখ। (২)\nখ) প্রথম ধারাটির প্রথম ২৩টি পদের সমষ্টি নির্ণয় কর। (৪)\nগ) দ্বিতীয় ধারাটি নির্ণয় করে প্রথম ৭টি পদের সমষ্টি বের কর। (৪)\nসমাধান: ক) a + 11d = 77; খ) S₂₃ = (23/2)[2a + 22d] = 23(a + 11d) = 23 × 77 = 1771; গ) ar=6, ar⁴=162 ⇒ r³=27 ⇒ r=3, a=2; ধারা = 2 + 6 + 18 + ..., S₇ = 2(3⁷−1)/(3−1) = 2186।',
  },
  {
    id: 'vbq-c10-math-jes-2024',
    board: 'Jashore',
    year: 2024,
    groupId: 'general',
    subjectId: 'c10-math',
    chapterId: 'c10-math-ch8',
    unitLabel: 'অধ্যায় ৮ — বৃত্ত',
    questionType: 'mcq',
    content:
      'প্রশ্ন (যশোর বোর্ড ২০২৪): বৃত্তের কেন্দ্রস্থ কোণ 120° হলে একই চাপের ওপর দণ্ডায়মান বৃত্তস্থ কোণের মান কত?\nঅপশন: (ক) 30° | (খ) 60° | (গ) 120° | (ঘ) 240°।\nসঠিক উত্তর: (খ) 60°।\nব্যাখ্যা: বৃত্তের একই চাপের ওপর দণ্ডায়মান কেন্দ্রস্থ কোণ বৃত্তস্থ কোণের দ্বিগুণ; তাই বৃত্তস্থ কোণ = 120° ÷ 2 = 60°।',
  },
  {
    id: 'vbq-c10-math-bar-2021',
    board: 'Barishal',
    year: 2021,
    groupId: 'general',
    subjectId: 'c10-math',
    chapterId: 'c10-math-ch17',
    unitLabel: 'অধ্যায় ১৭ — পরিসংখ্যান',
    questionType: 'mcq',
    content:
      'প্রশ্ন (বরিশাল বোর্ড ২০২১): উপাত্তসমূহের সংখ্যা n = 50 হলে, মধ্যক শ্রেণি নির্ণয়ের জন্য n/2-এর মান কত?\nঅপশন: (ক) 10 | (খ) 25 | (গ) 50 | (ঘ) 100।\nসঠিক উত্তর: (খ) 25।\nব্যাখ্যা: মোট গণসংখ্যা n = 50 হলে, ক্রমযোজিত গণসংখ্যা সারণিতে n/2 = 50/2 = 25তম পদ যে শ্রেণিতে অবস্থিত সেটিই মধ্যক শ্রেণি।',
  },

  // ---- HIGHER MATH ----
  {
    id: 'vbq-c10-hmath-dhk-2023',
    board: 'Dhaka',
    year: 2023,
    groupId: 'science',
    subjectId: 'c10-higher-math',
    chapterId: 'c10-hmath-ch7',
    unitLabel: 'অধ্যায় ৭ — অসীম ধারা',
    questionType: 'mcq',
    content:
      'প্রশ্ন (ঢাকা বোর্ড ২০২৩): 1 + 1/2 + 1/4 + 1/8 + ... অসীম গুণোত্তর ধারাটির অসীমতক সমষ্টি কত?\nঅপশন: (ক) 1 | (খ) 2 | (গ) 3/2 | (ঘ) সমষ্টি নেই।\nসঠিক উত্তর: (খ) 2।\nব্যাখ্যা: এখানে a = 1, r = 1/2 (< 1); অতএব S∞ = a / (1 − r) = 1 / (1 − 1/2) = 2।',
  },
  {
    id: 'vbq-c10-hmath-ctg-2022',
    board: 'Chattogram',
    year: 2022,
    groupId: 'science',
    subjectId: 'c10-higher-math',
    chapterId: 'c10-hmath-ch11',
    unitLabel: 'অধ্যায় ১১ — স্থানাঙ্ক জ্যামিতি',
    questionType: 'mcq',
    content:
      'প্রশ্ন (চট্টগ্রাম বোর্ড ২০২২): A(2, 3) ও B(5, 9) বিন্দুদ্বয়ের সংযোগ রেখার ঢাল কত?\nঅপশন: (ক) 1/2 | (খ) 2 | (গ) 3 | (ঘ) −2।\nসঠিক উত্তর: (খ) 2।\nব্যাখ্যা: ঢাল m = (y₂ − y₁) / (x₂ − x₁) = (9 − 3) / (5 − 2) = 6 / 3 = 2।',
  },

  // ---- PHYSICS ----
  {
    id: 'vbq-c10-phy-dhk-2023',
    board: 'Dhaka',
    year: 2023,
    groupId: 'science',
    subjectId: 'c10-physics',
    chapterId: 'c10-phy-ch2',
    unitLabel: 'অধ্যায় ২ — গতি',
    questionType: 'cq',
    content:
      'উদ্দীপক (ঢাকা বোর্ড ২০২৩): স্থির অবস্থান থেকে যাত্রা শুরু করে একটি গাড়ি 2 m/s² সুষম ত্বরণে 10 সেকেন্ড চলার পর 5 সেকেন্ড সমবেগে চলল।\nক) তাৎক্ষণিক দ্রুতি কাকে বলে? (১)\nখ) পড়ন্ত বস্তুর ক্ষেত্রে ত্বরণ ধ্রুবক হলেও বেগ সুষম নয় কেন? (২)\nগ) প্রথম 10 সেকেন্ডে গাড়িটির অতিক্রান্ত দূরত্ব নির্ণয় কর। (৩)\nঘ) সম্পূর্ণ 15 সেকেন্ডে গাড়িটির বেগ-সময় লেখচিত্র অঙ্কন করে মোট দূরত্ব নির্ণয় কর। (৪)\nসমাধান: গ) s₁ = ut + ½at² = 0 + ½ × 2 × 10² = 100 m; ঘ) ১০ সে. পর বেগ v = 0 + 2×10 = 20 m/s; পরবর্তী ৫ সে. সমবেগে দূরত্ব s₂ = 20×5 = 100 m; মোট দূরত্ব = 200 m।',
  },
  {
    id: 'vbq-c10-phy-raj-2024',
    board: 'Rajshahi',
    year: 2024,
    groupId: 'science',
    subjectId: 'c10-physics',
    chapterId: 'c10-phy-ch11',
    unitLabel: 'অধ্যায় ১১ — চল তড়িৎ',
    questionType: 'mcq',
    content:
      'প্রশ্ন (রাজশাহী বোর্ড ২০২৪): 6 Ω ও 3 Ω মানের দুটি রোধ সমান্তরালে যুক্ত থাকলে তাদের তুল্য রোধ কত হবে?\nঅপশন: (ক) 9 Ω | (খ) 4.5 Ω | (গ) 2 Ω | (ঘ) 0.5 Ω।\nসঠিক উত্তর: (গ) 2 Ω।\nব্যাখ্যা: 1/Rp = 1/6 + 1/3 = 3/6 = 1/2 ⇒ Rp = 2 Ω।',
  },
  {
    id: 'vbq-c10-phy-mym-2022',
    board: 'Mymensingh',
    year: 2022,
    groupId: 'science',
    subjectId: 'c10-physics',
    chapterId: 'c10-phy-ch9',
    unitLabel: 'অধ্যায় ৯ — আলোর প্রতিসরণ',
    questionType: 'mcq',
    content:
      'প্রশ্ন (ময়মনসিংহ বোর্ড ২০২২): একটি উত্তল লেন্সের ফোকাস দূরত্ব 25 cm হলে লেন্সটির ক্ষমতা কত?\nঅপশন: (ক) +4 D | (খ) −4 D | (গ) +0.04 D | (ঘ) +2.5 D।\nসঠিক উত্তর: (ক) +4 D।\nব্যাখ্যা: f = 25 cm = 0.25 m; ক্ষমতা P = 1 / f(m) = 1 / 0.25 = +4 ডায়প্টার (উত্তল লেন্সে ধনাত্মক)।',
  },

  // ---- CHEMISTRY ----
  {
    id: 'vbq-c10-chem-dhk-2023',
    board: 'Dhaka',
    year: 2023,
    groupId: 'science',
    subjectId: 'c10-chemistry',
    chapterId: 'c10-chem-ch6',
    unitLabel: 'অধ্যায় ৬ — মোলের ধারণা',
    questionType: 'mcq',
    content:
      'প্রশ্ন (ঢাকা বোর্ড ২০২৩): 1 মোল কার্বন ডাই-অক্সাইডে (CO₂) কতটি অণু থাকে?\nঅপশন: (ক) 6.023 × 10²² | (খ) 6.023 × 10²³ | (গ) 3.01 × 10²³ | (ঘ) 1.204 × 10²⁴।\nসঠিক উত্তর: (খ) 6.023 × 10²³।\nব্যাখ্যা: যেকোনো পদার্থের ১ মোলে অ্যাভোগাড্রো সংখ্যক অর্থাৎ 6.023 × 10²³টি অণু থাকে।',
  },
  {
    id: 'vbq-c10-chem-cum-2022',
    board: 'Cumilla',
    year: 2022,
    groupId: 'science',
    subjectId: 'c10-chemistry',
    chapterId: 'c10-chem-ch3',
    unitLabel: 'অধ্যায় ৩ — পদার্থের গঠন',
    questionType: 'cq',
    content:
      'উদ্দীপক (কুমিল্লা বোর্ড ২০২২): X ও Y দুটি মৌল যাদের পারমাণবিক সংখ্যা যথাক্রমে 11 ও 17।\nক) আইসোটোপ কাকে বলে? (১)\nখ) আর্গন একটি নিষ্ক্রিয় গ্যাস — ব্যাখ্যা কর। (২)\nগ) বোর মডেল অনুযায়ী X মৌলের ইলেকট্রন বিন্যাস দেখাও এবং পর্যায় সারণিতে অবস্থান নির্ণয় কর। (৩)\nঘ) X ও Y মৌলের মধ্যে গঠিত যৌগটির প্রকৃতি (আয়নিক না সমযোজী) ও পানিতে দ্রবণীয়তা বিশ্লেষণ কর। (৪)\nসমাধান: X = Na (2,8,1 → পর্যায় ৩, গ্রুপ ১), Y = Cl (2,8,7 → পর্যায় ৩, গ্রুপ ১৭); উৎপন্ন যৌগ NaCl যা ইলেকট্রন স্থানান্তরের মাধ্যমে আয়নিক বন্ধন গঠন করে এবং পোলার পানিতে দ্রবণীয়।',
  },

  // ---- BIOLOGY ----
  {
    id: 'vbq-c10-bio-dhk-2024',
    board: 'Dhaka',
    year: 2024,
    groupId: 'science',
    subjectId: 'c10-biology',
    chapterId: 'c10-bio-ch4',
    unitLabel: 'অধ্যায় ৪ — জীবনীশক্তি',
    questionType: 'mcq',
    content:
      'প্রশ্ন (ঢাকা বোর্ড ২০২৪): সবাত শ্বসনে ১ অণু গ্লুকোজ সম্পূর্ণ জারিত হলে নিট কতটি ATP উৎপন্ন হয়?\nঅপশন: (ক) 2টি | (খ) 18টি | (গ) 36 বা 38টি | (ঘ) 40টি।\nসঠিক উত্তর: (গ) 36 বা 38টি।\nব্যাখ্যা: গ্লাইকোলাইসিস, এসিটাইল CoA, ক্রেবস চক্র ও ইলেকট্রন ট্রান্সপোর্ট চেইন শেষে সবাত শ্বসনে ১ অণু গ্লুকোজ থেকে ৩৮ ATP (প্রকৃত নিট ৩৬–৩৮ ATP) পাওয়া যায়।',
  },
  {
    id: 'vbq-c10-bio-syl-2023',
    board: 'Sylhet',
    year: 2023,
    groupId: 'science',
    subjectId: 'c10-biology',
    chapterId: 'c10-bio-ch8',
    unitLabel: 'অধ্যায় ৮ — রেচন প্রক্রিয়া',
    questionType: 'cq',
    content:
      'উদ্দীপক (সিলেট বোর্ড ২০২৩): ৬০ বছর বয়স্ক করিম সাহেবের উভয় বৃক্ক হঠাৎ অকেজো হয়ে যাওয়ায় চিকিৎসক তাঁকে প্রতি সপ্তাহে একটি বিশেষ যন্ত্রের সাহায্যে রক্ত পরিশোধনের পরামর্শ দেন।\nক) নেফ্রন কী? (১)\nখ) মূত্রের রঙ হালকা হলুদ হয় কেন? (২)\nগ) করিম সাহেবের চিকিৎসায় ব্যবহৃত পদ্ধতিটি (ডায়ালাইসিস) ব্যাখ্যা কর। (৩)\nঘ) স্থায়ী সমাধানের জন্য বৃক্ক প্রতিস্থাপন ও ডায়ালাইসিসের মধ্যে কোনটি উত্তম? বিশ্লেষণ কর। (৪)\nসমাধান: ক) বৃক্কের গঠন ও কাজের একক; খ) ইউরোক্রোম নামক রঞ্জক পদার্থের কারণে; গ-ঘ) হিমোডায়ালাইসিস মেশিনের আংশিক বৈষম্যভেদ্য ঝিল্লি এবং টিস্যু ম্যাচিংয়ের পর বৃক্ক প্রতিস্থাপনের দীর্ঘমেয়াদি সুবিধা আলোচনা কর।',
  },

  // ---- ICT ----
  {
    id: 'vbq-c10-ict-dhk-2023',
    board: 'Dhaka',
    year: 2023,
    groupId: 'general',
    subjectId: 'c10-ict',
    chapterId: 'c10-ict-ch4',
    unitLabel: 'অধ্যায় ৪ — স্প্রেডশিট',
    questionType: 'mcq',
    content:
      'প্রশ্ন (ঢাকা বোর্ড ২০২৩): স্প্রেডশিট প্রোগ্রামে (MS Excel) A1 থেকে A5 সেলের সংখ্যাগুলো যোগ করার সঠিক সূত্র কোনটি?\nঅপশন: (ক) SUM(A1:A5) | (খ) =SUM(A1:A5) | (গ) =ADD(A1-A5) | (ঘ) =SUM(A1+A5)।\nসঠিক উত্তর: (খ) =SUM(A1:A5)।\nব্যাখ্যা: Excel-এ প্রতিটি ফর্মুলা ‘=’ চিহ্ন দিয়ে শুরু হয় এবং রেঞ্জ বোঝাতে কোলন (:) ব্যবহৃত হয়।',
  },
  {
    id: 'vbq-c10-ict-tec-2022',
    board: 'Technical',
    year: 2022,
    groupId: 'general',
    subjectId: 'c10-ict',
    chapterId: 'c10-ict-ch2',
    unitLabel: 'অধ্যায় ২ — কম্পিউটার নিরাপত্তা',
    questionType: 'mcq',
    content:
      'প্রশ্ন (কারিগরি বোর্ড ২০২২): নিচের কোনটি শক্তিশালী পাসওয়ার্ডের বৈশিষ্ট্য নয়?\nঅপশন: (ক) বড় ও ছোট হাতের অক্ষরের মিশ্রণ | (খ) নিজের জন্মতারিখ ও নাম ব্যবহার | (গ) বিশেষ চিহ্ন (@, #, $) ব্যবহার | (ঘ) অন্তত ৮ অক্ষরের দৈর্ঘ্য।\nসঠিক উত্তর: (খ) নিজের জন্মতারিখ ও নাম ব্যবহার।\nব্যাখ্যা: নিজের নাম বা জন্মতারিখ সহজেই অনুমান করা যায় বলে এটি নিরাপত্তার জন্য ঝুঁকিপূর্ণ।',
  },

  // ---- BGS & GENERAL SCIENCE ----
  {
    id: 'vbq-c10-bgs-dhk-2023',
    board: 'Dhaka',
    year: 2023,
    groupId: 'science',
    subjectId: 'c10-bgs',
    chapterId: 'c10-bgs-ch1',
    unitLabel: 'অধ্যায় ১ — ঐতিহাসিক ৬ দফা',
    questionType: 'mcq',
    content:
      'প্রশ্ন (ঢাকা বোর্ড ২০২৩): ১৯৬৬ সালের ৬ দফা আন্দোলনের মূল লক্ষ্য কী ছিল?\nঅপশন: (ক) প্রাদেশিক স্বায়ত্তশাসন অর্জন | (খ) সামরিক শাসন দীর্ঘায়িত করা | (গ) রাজধানী স্থানান্তর | (ঘ) এক ইউনিট প্রথা বহাল রাখা।\nসঠিক উত্তর: (ক) প্রাদেশিক স্বায়ত্তশাসন অর্জন।\nব্যাখ্যা: পূর্ব বাংলার অর্থনৈতিক ও রাজনৈতিক বৈষম্য দূর করে পূর্ণ প্রাদেশিক স্বায়ত্তশাসন নিশ্চিত করাই ছিল ৬ দফার মূল দাবি।',
  },
  {
    id: 'vbq-c10-gensci-raj-2023',
    board: 'Rajshahi',
    year: 2023,
    groupId: 'humanities',
    subjectId: 'c10-gen-science',
    chapterId: 'c10-gensci-ch1',
    unitLabel: 'অধ্যায় ১ — পুষ্টি ও BMI',
    questionType: 'mcq',
    content:
      'প্রশ্ন (রাজশাহী বোর্ড ২০২৩): একজন ব্যক্তির ভর 64 কেজি এবং উচ্চতা 1.6 মিটার হলে তাঁর BMI কত?\nঅপশন: (ক) 20 | (খ) 25 | (গ) 30 | (ঘ) 40।\nসঠিক উত্তর: (খ) 25।\nব্যাখ্যা: BMI = ভর (kg) ÷ [উচ্চতা (m)]² = 64 ÷ (1.6)² = 64 ÷ 2.56 = 25।',
  },

  // ---- HUMANITIES (History, Economics, Civics, Geography) ----
  {
    id: 'vbq-c10-hist-ctg-2023',
    board: 'Chattogram',
    year: 2023,
    groupId: 'humanities',
    subjectId: 'c10-history',
    chapterId: 'c10-hist-ch8',
    unitLabel: 'অধ্যায় ৮ — পলাশীর যুদ্ধ',
    questionType: 'mcq',
    content:
      'প্রশ্ন (চট্টগ্রাম বোর্ড ২০২৩): বাংলার শেষ স্বাধীন নবাব সিরাজউদ্দৌলার সাথে ইংরেজদের পলাশীর যুদ্ধ কত তারিখে সংঘটিত হয়?\nঅপশন: (ক) ১৭ জুন ১৭৫৭ | (খ) ২৩ জুন ১৭৫৭ | (গ) ২২ অক্টোবর ১৭৬৪ | (ঘ) ১২ আগস্ট ১৭৬৫।\nসঠিক উত্তর: (খ) ২৩ জুন ১৭৫৭।\nব্যাখ্যা: ১৭৫৭ সালের ২৩ জুন ভাগীরথী নদীর তীরে পলাশীর আম্রকাননে এই যুদ্ধ সংঘটিত হয়।',
  },
  {
    id: 'vbq-c10-eco-dhk-2022',
    board: 'Dhaka',
    year: 2022,
    groupId: 'humanities',
    subjectId: 'c10-economics',
    chapterId: 'c10-eco-ch3',
    unitLabel: 'অধ্যায় ৩ — চাহিদা ও ভারসাম্য',
    questionType: 'mcq',
    content:
      'প্রশ্ন (ঢাকা বোর্ড ২০২২): অন্যান্য অবস্থা স্থির থাকলে কোনো দ্রব্যের দাম বাড়লে চাহিদার পরিমাণ কী হয়?\nঅপশন: (ক) বাড়ে | (খ) কমে | (গ) স্থির থাকে | (ঘ) শূন্য হয়।\nসঠিক উত্তর: (খ) কমে।\nব্যাখ্যা: চাহিদা বিধি অনুযায়ী দাম ও চাহিদার পরিমাণের মধ্যে বিপরীত সম্পর্ক বিদ্যমান।',
  },
  {
    id: 'vbq-c10-civ-jes-2023',
    board: 'Jashore',
    year: 2023,
    groupId: 'humanities',
    subjectId: 'c10-civics',
    chapterId: 'c10-civ-ch6',
    unitLabel: 'অধ্যায় ৬ — জাতীয় সংসদ',
    questionType: 'mcq',
    content:
      'প্রশ্ন (যশোর বোর্ড ২০২৩): বাংলাদেশের জাতীয় সংসদের মোট সদস্য সংখ্যা কত?\nঅপশন: (ক) ৩০০ জন | (খ) ৩৩০ জন | (গ) ৩৪৫ জন | (ঘ) ৩৫০ জন।\nসঠিক উত্তর: (ঘ) ৩৫০ জন।\nব্যাখ্যা: সরাসরি নির্বাচিত ৩০০ সাধারণ আসন এবং ৫০টি সংরক্ষিত নারী আসন নিয়ে মোট ৩৫০ জন সংসদ সদস্য।',
  },
  {
    id: 'vbq-c10-geo-din-2024',
    board: 'Dinajpur',
    year: 2024,
    groupId: 'humanities',
    subjectId: 'c10-geography',
    chapterId: 'c10-geo-ch2',
    unitLabel: 'অধ্যায় ২ — দ্রাঘিমা ও সময়',
    questionType: 'mcq',
    content:
      'প্রশ্ন (দিনাজপুর বোর্ড ২০২৪): ১° দ্রাঘিমার পার্থক্যে সময়ের পার্থক্য কত মিনিট হয়?\nঅপশন: (ক) ২ মিনিট | (খ) ৪ মিনিট | (গ) ১৫ মিনিট | (ঘ) ৬০ মিনিট।\nসঠিক উত্তর: (খ) ৪ মিনিট।\nব্যাখ্যা: পৃথিবী ৩৬০° ঘুরে ২৪ ঘণ্টা (১৪৪০ মিনিট)-এ; অতএব ১° ঘুরতে লাগে ১৪৪০ ÷ ৩৬০ = ৪ মিনিট।',
  },

  // ---- BUSINESS STUDIES (Accounting, Finance, Business Entrepreneurship) ----
  {
    id: 'vbq-c10-acc-dhk-2023',
    board: 'Dhaka',
    year: 2023,
    groupId: 'business-studies',
    subjectId: 'c10-accounting',
    chapterId: 'c10-acc-ch2',
    unitLabel: 'অধ্যায় ২ — হিসাব সমীকরণ',
    questionType: 'mcq',
    content:
      'প্রশ্ন (ঢাকা বোর্ড ২০২৩): ধারে আসবাবপত্র ক্রয় করলে হিসাব সমীকরণে (A = L + E) কী প্রভাব পড়ে?\nঅপশন: (ক) A বাড়ে ও E কমে | (খ) A বাড়ে ও L বাড়ে | (গ) A কমে ও L বাড়ে | (ঘ) কোনো প্রভাব পড়ে না।\nসঠিক উত্তর: (খ) A বাড়ে ও L বাড়ে।\nব্যাখ্যা: আসবাবপত্র একটি সম্পদ (A বৃদ্ধি) এবং ধারে ক্রয়ের ফলে পাওনাদার নামক দায় (L বৃদ্ধি) সৃষ্টি হয়।',
  },
  {
    id: 'vbq-c10-fin-cum-2023',
    board: 'Cumilla',
    year: 2023,
    groupId: 'business-studies',
    subjectId: 'c10-finance',
    chapterId: 'c10-fin-ch3',
    unitLabel: 'অধ্যায় ৩ — অর্থের সময়মূল্য',
    questionType: 'cq',
    content:
      'উদ্দীপক (কুমিল্লা বোর্ড ২০২৩): জনাব করিম ৫ বছর পর ২,০০,০০০ টাকা পেতে চান। পদ্মা ব্যাংক বার্ষিক ১০% চক্রবৃদ্ধি সুদের এবং মেঘনা ব্যাংক বার্ষিক ৯.৫% হারে অর্ধ-বার্ষিক চক্রবৃদ্ধি সুদের প্রস্তাব দেয়।\nক) অর্থের সময়মূল্যের মূল কারণ কী? (১)\nখ) বাট্টাকরণ প্রক্রিয়া বলতে কী বোঝায়? (২)\nগ) পদ্মা ব্যাংকে জনাব করিমকে বর্তমানে কত টাকা জমা রাখতে হবে? (৩)\nঘ) প্রকৃত সুদের হার (EAR) নির্ণয় করে কোন ব্যাংকটি লাভজনক তা মতামত দাও। (৪)\nসমাধান: গ) PV = FV/(1+i)ⁿ = 200000/(1.10)⁵ ≈ ১,২৪,১৮৪ টাকা; ঘ) মেঘনা ব্যাংকের EAR = (1 + 0.095/2)² − 1 ≈ ৯.৭৩%, যা পদ্মা ব্যাংকের ১০% থেকে কম। সুতরাং সঞ্চয়ের ক্ষেত্রে পদ্মা ব্যাংক (বেশি সুদে কম বর্তমান জমা) বেশি লাভজনক।',
  },
  {
    id: 'vbq-c10-busent-bar-2022',
    board: 'Barishal',
    year: 2022,
    groupId: 'business-studies',
    subjectId: 'c10-business-ent',
    chapterId: 'c10-busent-ch4',
    unitLabel: 'অধ্যায় ৪ — অংশীদারি ব্যবসায়',
    questionType: 'mcq',
    content:
      'প্রশ্ন (বরিশাল বোর্ড ২০২২): বাংলাদেশে প্রচলিত ১৯৩২ সালের অংশীদারি আইন অনুযায়ী সাধারণ অংশীদারি ব্যবসায়ের সর্বোচ্চ সদস্য সংখ্যা কত?\nঅপশন: (ক) ৭ জন | (খ) ১০ জন | (গ) ২০ জন | (ঘ) ৫০ জন।\nসঠিক উত্তর: (গ) ২০ জন।\nব্যাখ্যা: সাধারণ অংশীদারি ব্যবসায়ে ২ থেকে ২০ জন এবং ব্যাংকিং অংশীদারি ব্যবসায়ে সর্বোচ্চ ১০ জন সদস্য থাকতে পারে।',
  },
  {
    id: 'vbq-c10-rel-mad-2023',
    board: 'Madrasah',
    year: 2023,
    groupId: 'general',
    subjectId: 'c10-religion',
    chapterId: 'c10-rel-ch2',
    unitLabel: 'অধ্যায় ২ — শরিয়তের উৎস',
    questionType: 'mcq',
    content:
      'প্রশ্ন (মাদ্রাসা ও সাধারণ বোর্ড ২০২৩): ইসলামি শরিয়তের প্রথম ও সর্বপ্রধান উৎস কোনটি?\nঅপশন: (ক) সুন্নাহ | (খ) আল-কুরআন | (গ) ইজমা | (ঘ) কিয়াস।\nসঠিক উত্তর: (খ) আল-কুরআন।\nব্যাখ্যা: শরিয়তের চারটি মূল উৎস: আল-কুরআন, সুন্নাহ (হাদিস), ইজমা ও কিয়াস — যার মধ্যে আল-কুরআন প্রথম ও চূড়ান্ত উৎস।',
  },
];

export const CLASS10_VERIFIED_BOARD_QUESTIONS: BoardQuestion[] =
  RAW_VERIFIED_SSC_BOARD_ITEMS.map((item) => ({
    id: item.id,
    board: item.board,
    year: item.year,
    classId: 'class-10',
    groupId: item.groupId,
    subjectId: item.subjectId,
    chapterId: item.chapterId,
    unitLabel: item.unitLabel,
    questionType: item.questionType,
    content: item.content,
    source: `SSC Board Exam ${item.year} — ${item.board} Board (Verified Archive)`,
    sourceCategory: 'board',
    verificationStatus: 'verified',
    isPublished: true,
    createdAt: '2026-04-01T00:00:00.000Z',
  }));
