export type AdmissionTrack = 'engineering' | 'public_university' | 'gst';

export interface AdmissionQuestion {
  id: string;
  track: AdmissionTrack[];
  subjectBn: string;
  subjectEn: string;
  topicBn: string;
  topicEn: string;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  difficulty: 'medium' | 'hard';
  sourceNote: string;
}

/**
 * Curated practice question bank for University Admission preparation in Bangladesh.
 * Note: RH Learn is NOT officially affiliated with any university or admission committee.
 * All items below are standard HSC-syllabus analytical practice questions for Engineering,
 * Public University (DU/RU/CU/JU style), and GST preparation.
 */
export const ADMISSION_QUESTIONS_BANK: AdmissionQuestion[] = [
  // ---- Physics ----
  {
    id: 'adm-phy-1',
    track: ['engineering', 'public_university', 'gst'],
    subjectBn: 'পদার্থবিজ্ঞান',
    subjectEn: 'Physics',
    topicBn: 'তাপগতিবিদ্যা',
    topicEn: 'Thermodynamics',
    questionText: 'একটি কার্নো ইঞ্জিন 600 K ও 300 K তাপমাত্রার মধ্যে কাজ করলে তার সর্বোচ্চ দক্ষতা কত হবে?',
    options: ['25%', '50%', '66.7%', '75%'],
    correctIndex: 1,
    explanation: 'η = (1 − T₂/T₁) × 100% = (1 − 300/600) × 100% = 50%।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },
  {
    id: 'adm-phy-2',
    track: ['engineering', 'gst'],
    subjectBn: 'পদার্থবিজ্ঞান',
    subjectEn: 'Physics',
    topicBn: 'স্থির তড়িৎ',
    topicEn: 'Electrostatics',
    questionText: 'দুটি বিন্দু চার্জের মধ্যবর্তী দূরত্ব দ্বিগুণ করা হলে তাদের মধ্যবর্তী কুলম্ব বল পূর্বের বলের কত গুণ হবে?',
    options: ['2 গুণ', '4 গুণ', '1/2 গুণ', '1/4 গুণ'],
    correctIndex: 3,
    explanation: 'F ∝ 1/r²; দূরত্ব 2r হলে বল F′ = F/4।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },
  {
    id: 'adm-phy-3',
    track: ['engineering', 'public_university'],
    subjectBn: 'পদার্থবিজ্ঞান',
    subjectEn: 'Physics',
    topicBn: 'আধুনিক পদার্থবিজ্ঞান',
    topicEn: 'Modern Physics',
    questionText: 'একটি তেজস্ক্রিয় পদার্থের অর্ধায়ু 10 দিন হলে এর ক্ষয় ধ্রুবক (λ) কত?',
    options: ['0.0693 / দিন', '0.693 / দিন', '6.93 / দিন', '0.1 / দিন'],
    correctIndex: 0,
    explanation: 'λ = ln(2) / T½ = 0.693 / 10 = 0.0693 দিন⁻¹।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },
  {
    id: 'adm-phy-4',
    track: ['engineering', 'gst'],
    subjectBn: 'পদার্থবিজ্ঞান',
    subjectEn: 'Physics',
    topicBn: 'ভৌত আলোকবিজ্ঞান',
    topicEn: 'Physical Optics',
    questionText: 'ইয়ং-এর দ্বি-চিড় পরীক্ষায় চিড়দ্বয়ের মধ্যবর্তী দূরত্ব অর্ধেক করলে ডোরার ব্যবধান কী হবে?',
    options: ['অর্ধেক হবে', 'দ্বিগুণ হবে', 'চারগুণ হবে', 'অপরিবর্তিত থাকবে'],
    correctIndex: 1,
    explanation: 'ডোরার ব্যবধান β = λD/d; d অর্ধেক করলে β দ্বিগুণ হয়।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },
  {
    id: 'adm-phy-5',
    track: ['engineering', 'public_university', 'gst'],
    subjectBn: 'পদার্থবিজ্ঞান',
    subjectEn: 'Physics',
    topicBn: 'চল তড়িৎ',
    topicEn: 'Current Electricity',
    questionText: 'সমান রোধ R বিশিষ্ট n সংখ্যক রোধ সমান্তরালে যুক্ত করলে তুল্য রোধ কত হবে?',
    options: ['nR', 'R/n', 'n²R', 'R/n²'],
    correctIndex: 1,
    explanation: '1/Rp = n/R ⇒ Rp = R/n।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },

  // ---- Chemistry ----
  {
    id: 'adm-chem-1',
    track: ['engineering', 'public_university', 'gst'],
    subjectBn: 'রসায়ন',
    subjectEn: 'Chemistry',
    topicBn: 'পরিমাণগত রসায়ন',
    topicEn: 'Quantitative Chemistry',
    questionText: '0.01 M H₂SO₄ জলীয় দ্রবণের pH এর মান কত? (পূর্ণ বিয়োজন ধরে)',
    options: ['1.0', '1.7', '2.0', '2.3'],
    correctIndex: 1,
    explanation: '[H⁺] = 2 × 0.01 = 0.02 M; pH = −log(0.02) ≈ 1.70।',
    difficulty: 'hard',
    sourceNote: 'Standard HSC-based admission practice',
  },
  {
    id: 'adm-chem-2',
    track: ['public_university', 'gst', 'engineering'],
    subjectBn: 'রসায়ন',
    subjectEn: 'Chemistry',
    topicBn: 'জৈব রসায়ন',
    topicEn: 'Organic Chemistry',
    questionText: 'নিচের কোন যৌগটি আয়োডোফর্ম (CHI₃) বিক্রিয়ায় সাড়া দেয়?',
    options: ['মিথান্যাল (HCHO)', 'ইথান্যাল (CH₃CHO)', 'ডাইইথাইল ইথার', 'বেনজিন'],
    correctIndex: 1,
    explanation: 'ইথান্যালে CH₃−CO− কার্যকরী কাঠামো থাকায় এটি হলুদ CHI₃ অধঃক্ষেপ দেয়।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },
  {
    id: 'adm-chem-3',
    track: ['engineering', 'gst'],
    subjectBn: 'রসায়ন',
    subjectEn: 'Chemistry',
    topicBn: 'পরিবেশ রসায়ন',
    topicEn: 'Environmental Chemistry',
    questionText: 'আদর্শ গ্যাস সমীকরণ অনুযায়ী STP-তে 1 mol যেকোনো আদর্শ গ্যাসের আয়তন কত?',
    options: ['22.4 L', '24.79 L', '18.0 L', '11.2 L'],
    correctIndex: 0,
    explanation: 'STP (0°C, 1 atm)-তে 1 mol আদর্শ গ্যাসের আয়তন 22.4 L।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },
  {
    id: 'adm-chem-4',
    track: ['public_university', 'gst'],
    subjectBn: 'রসায়ন',
    subjectEn: 'Chemistry',
    topicBn: 'তড়িৎ রসায়ন',
    topicEn: 'Electrochemistry',
    questionText: '1 মোল Al³⁺ আয়নকে Al ধাতুতে বিজারিত করতে কত ফ্যারাডে (F) তড়িৎ প্রয়োজন?',
    options: ['1 F', '2 F', '3 F', '6 F'],
    correctIndex: 2,
    explanation: 'Al³⁺ + 3e⁻ → Al; তাই 3 মোল ইলেকট্রন = 3 F চার্জ প্রয়োজন।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },

  // ---- Mathematics ----
  {
    id: 'adm-math-1',
    track: ['engineering', 'public_university', 'gst'],
    subjectBn: 'উচ্চতর গণিত',
    subjectEn: 'Higher Math',
    topicBn: 'জটিল সংখ্যা',
    topicEn: 'Complex Numbers',
    questionText: 'ω এককের জটিল ঘনমূল হলে (1 + ω − ω²)(1 − ω + ω²) এর মান কত?',
    options: ['0', '1', '4', '−4'],
    correctIndex: 2,
    explanation: '1 + ω = −ω² এবং 1 + ω² = −ω; গুণফল = (−2ω²)(−2ω) = 4ω³ = 4।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },
  {
    id: 'adm-math-2',
    track: ['engineering', 'gst'],
    subjectBn: 'উচ্চতর গণিত',
    subjectEn: 'Higher Math',
    topicBn: 'বহুপদী',
    topicEn: 'Polynomials',
    questionText: 'x² − 5x + k = 0 সমীকরণের মূলদ্বয় সমান হলে k এর মান কত?',
    options: ['25', '25/4', '5/2', '4/25'],
    correctIndex: 1,
    explanation: 'নিশ্চায়ক D = b² − 4ac = 0 ⇒ 25 − 4k = 0 ⇒ k = 25/4।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },
  {
    id: 'adm-math-3',
    track: ['engineering', 'public_university', 'gst'],
    subjectBn: 'উচ্চতর গণিত',
    subjectEn: 'Higher Math',
    topicBn: 'কনিক',
    topicEn: 'Conics',
    questionText: 'y² = 12x পরাবৃত্তটির উপকেন্দ্রিক লম্বের দৈর্ঘ্য কত?',
    options: ['3', '6', '12', '24'],
    correctIndex: 2,
    explanation: 'y² = 4ax সমীকরণে উপকেন্দ্রিক লম্বের দৈর্ঘ্য = 4a = 12।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },
  {
    id: 'adm-math-4',
    track: ['engineering', 'gst'],
    subjectBn: 'উচ্চতর গণিত',
    subjectEn: 'Higher Math',
    topicBn: 'সম্ভাবনা',
    topicEn: 'Probability',
    questionText: 'একটি নিরপেক্ষ ছক্কা একবার নিক্ষেপ করলে জোড় সংখ্যা অথবা 5 ওঠার সম্ভাবনা কত?',
    options: ['1/2', '2/3', '5/6', '1/3'],
    correctIndex: 1,
    explanation: 'অনুকূল ফলাফল {2, 4, 6, 5} = 4টি; সম্ভাবনা = 4/6 = 2/3।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },

  // ---- Biology ----
  {
    id: 'adm-bio-1',
    track: ['public_university', 'gst'],
    subjectBn: 'জীববিজ্ঞান',
    subjectEn: 'Biology',
    topicBn: 'রক্ত সংবহন',
    topicEn: 'Circulation',
    questionText: 'মানবদেহে কোন রক্তের গ্রুপটিকে সর্বজনীন দাতা বলা হয়?',
    options: ['AB⁺', 'AB⁻', 'O⁺', 'O⁻'],
    correctIndex: 3,
    explanation: 'O⁻ রক্তে A, B বা Rh কোনো অ্যান্টিজেন থাকে না বলে এটি সর্বজনীন দাতা।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },
  {
    id: 'adm-bio-2',
    track: ['public_university', 'gst'],
    subjectBn: 'জীববিজ্ঞান',
    subjectEn: 'Biology',
    topicBn: 'জিনতত্ত্ব',
    topicEn: 'Genetics',
    questionText: 'মেন্ডেলের প্রথম সূত্রের ফিনোটাইপিক অনুপাত (মনোহাইব্রিড ক্রস) কত?',
    options: ['1 : 1', '3 : 1', '9 : 3 : 3 : 1', '1 : 2 : 1'],
    correctIndex: 1,
    explanation: 'একসংকর ক্রসে F₂ জনুতে ফিনোটাইপিক অনুপাত 3:1 এবং জিনোটাইপিক অনুপাত 1:2:1।',
    difficulty: 'medium',
    sourceNote: 'Standard HSC-based admission practice',
  },

  // ---- English & Bangla & GK (Public Univ / GST) ----
  {
    id: 'adm-eng-1',
    track: ['public_university', 'gst'],
    subjectBn: 'ইংরেজি',
    subjectEn: 'English',
    topicBn: 'Grammar',
    topicEn: 'Grammar',
    questionText: 'Choose the correct sentence:',
    options: [
      'It is high time we change our habits.',
      'It is high time we changed our habits.',
      'It is high time we have changed our habits.',
      'It is high time we changing our habits.',
    ],
    correctIndex: 1,
    explanation: '"It is high time + subject" takes Past Indefinite (V2).',
    difficulty: 'medium',
    sourceNote: 'Standard university admission English practice',
  },
  {
    id: 'adm-eng-2',
    track: ['public_university', 'gst'],
    subjectBn: 'ইংরেজি',
    subjectEn: 'English',
    topicBn: 'Preposition',
    topicEn: 'Preposition',
    questionText: 'He is proficient ___ mathematics and physics.',
    options: ['at', 'in', 'with', 'over'],
    correctIndex: 1,
    explanation: 'The appropriate preposition after "proficient" is "in".',
    difficulty: 'medium',
    sourceNote: 'Standard university admission English practice',
  },
  {
    id: 'adm-ban-1',
    track: ['public_university', 'gst'],
    subjectBn: 'বাংলা',
    subjectEn: 'Bangla',
    topicBn: 'বানান ও ব্যাকরণ',
    topicEn: 'Spelling & Grammar',
    questionText: 'কোন বানানটি প্রমিত বাংলা বানান অনুযায়ী শুদ্ধ?',
    options: ['সমীচিন', 'সমীচীন', 'সমিচীন', 'সমিচিন'],
    correctIndex: 1,
    explanation: '‘সমীচীন’ শব্দের উভয় ই-কারই দীর্ঘ-ঈ (ী)।',
    difficulty: 'medium',
    sourceNote: 'Standard university admission Bangla practice',
  },
  {
    id: 'adm-gk-1',
    track: ['public_university', 'gst'],
    subjectBn: 'সাধারণ জ্ঞান',
    subjectEn: 'General Knowledge',
    topicBn: 'বাংলাদেশের ইতিহাস',
    topicEn: 'Bangladesh History',
    questionText: 'মুজিবনগর সরকার কত তারিখে শপথ গ্রহণ করেছিল?',
    options: ['২৬ মার্চ ১৯৭১', '১০ এপ্রিল ১৯৭১', '১৭ এপ্রিল ১৯৭১', '১৬ ডিসেম্বর ১৯৭১'],
    correctIndex: 2,
    explanation: '১০ এপ্রিল ১৯৭১ গঠিত মুজিবনগর সরকার ১৭ এপ্রিল ১৯৭১ বৈদ্যনাথতলায় শপথ গ্রহণ করে।',
    difficulty: 'medium',
    sourceNote: 'Verified Bangladesh Liberation War fact',
  },
];

export const ADMISSION_TRACK_META: Record<
  AdmissionTrack,
  {
    titleBn: string;
    titleEn: string;
    descBn: string;
    descEn: string;
    durationMinutes: number;
    negativePerWrong: number;
  }
> = {
  engineering: {
    titleBn: 'ইঞ্জিনিয়ারিং ভর্তি প্রস্তুতি',
    titleEn: 'Engineering Admission Prep',
    descBn: 'পদার্থবিজ্ঞান, রসায়ন ও উচ্চতর গণিতের বিশ্লেষণধর্মী MCQ ও টাইমড মক টেস্ট।',
    descEn: 'Analytical Physics, Chemistry & Higher Math MCQs and timed mock tests.',
    durationMinutes: 15,
    negativePerWrong: 0.25,
  },
  public_university: {
    titleBn: 'পাবলিক বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি',
    titleEn: 'Public University Admission Prep',
    descBn: 'বিজ্ঞান, ইংরেজি, বাংলা ও সাধারণ জ্ঞানভিত্তিক সমন্বিত অনুশীলন।',
    descEn: 'Integrated practice across Science, English, Bangla & General Knowledge.',
    durationMinutes: 15,
    negativePerWrong: 0.25,
  },
  gst: {
    titleBn: 'GST গুচ্ছ ভর্তি প্রস্তুতি',
    titleEn: 'GST Cluster Admission Prep',
    descBn: 'গুচ্ছ পদ্ধতির মান অনুযায়ী দ্রুত সমাধান ও নেগেটিভ মার্কিং প্র্যাকটিস।',
    descEn: 'Fast-paced cluster admission practice with negative marking simulation.',
    durationMinutes: 15,
    negativePerWrong: 0.25,
  },
};
