import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Landmark,
  Layers,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Swords,
  UserCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PWAInstallButton } from '../components/PwaControls';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { HscGroupId } from '../types';

export function LandingPage() {
  const { t } = useLanguage();
  const { firebaseUser } = useAuth();
  const [selectedGroup, setSelectedGroup] = useState<HscGroupId>('science');

  const groupTracks: Record<
    HscGroupId,
    {
      name: string;
      classScope: string;
      summary: string;
      papersCount: string;
      chaptersCount: string;
      compulsory: string[];
      groupSubjects: string[];
    }
  > = {
    general: {
      name: t('সাধারণ বিভাগ (৬ষ্ঠ – ৮ম শ্রেণি)', 'General Track (Classes 6 – 8)'),
      classScope: t('৬ষ্ঠ, ৭ম ও ৮ম শ্রেণি', 'Classes 6, 7 & 8'),
      summary: t(
        'NCTB পাঠ্যক্রম অনুযায়ী ৬ষ্ঠ, ৭ম ও ৮ম শ্রেণির বাংলা, ইংরেজি, গণিত, বিজ্ঞান, ডিজিটাল প্রযুক্তি ও সামাজিক বিজ্ঞানের সুবিন্যস্ত প্রস্তুতি।',
        'NCTB-aligned foundation lessons, formula sheets, and chapter quizzes across all 10+ Class 6–8 core subjects.'
      ),
      papersCount: t('১০+ বিষয় প্রতি শ্রেণি', '10+ Subjects / Class'),
      chaptersCount: t('অধ্যায় ও অনুশীলনী', 'Chapter Drills'),
      compulsory: [
        t('বাংলা, ইংরেজি ও গণিত (৬ষ্ঠ–৮ম)', 'Bangla, English & Mathematics (Class 6–8)'),
        t('ডিজিটাল প্রযুক্তি / ICT (৬ষ্ঠ–৮ম)', 'ICT & Digital Technology (Class 6–8)'),
        t('ধর্ম ও নৈতিক শিক্ষা, জীবন ও জীবিকা, স্বাস্থ্য সুরক্ষা', 'Religion, Life & Livelihood, Health & Arts'),
      ],
      groupSubjects: [
        t('সাধারণ বিজ্ঞান (৬ষ্ঠ–৮ম)', 'General Science (Class 6–8)'),
        t('ইতিহাস, সামাজিক বিজ্ঞান ও BGS', 'History, Social Science & BGS'),
        t('সৃজনশীল (CQ) ও MCQ অনুশীলন ব্যাংক', 'CQ & MCQ Practice Bank'),
      ],
    },
    science: {
      name: t('বিজ্ঞান বিভাগ (Class 9–12 / SSC & HSC)', 'Science Group (Class 9–12)'),
      classScope: t('৯ম–১০ম (SSC) ও ১১শ–১২শ (HSC)', 'Class 9–10 (SSC) & 11–12 (HSC)'),
      summary: t(
        'SSC (৯ম–১০ম) এবং HSC (১ম ও ২য় বর্ষ) বিজ্ঞান বিভাগের প্রথম ও দ্বিতীয় পত্রভিত্তিক অধ্যায় ও টপিক বিন্যাস।',
        'Chapter and topic structure organized for Class 9–10 SSC and Class 11–12 HSC Science tracks.'
      ),
      papersCount: t('১২+ পত্র ও বিষয়', '12+ Subject Papers'),
      chaptersCount: t('২০১৫–২০২৪ বোর্ড আর্কাইভ', '2015–2024 Board Bank'),
      compulsory: [
        t('বাংলা ও ইংরেজি (SSC ও HSC)', 'Bangla & English (SSC & HSC)'),
        t('সাধারণ গণিত, ICT ও BGS (SSC)', 'General Math, ICT & BGS (SSC)'),
        t('১০ বছরের বোর্ড প্রশ্ন আর্কাইভ', '10-Year Board Archive'),
      ],
      groupSubjects: [
        t('পদার্থবিজ্ঞান (৯ম–১২শ)', 'Physics (Class 9–12)'),
        t('রসায়ন (৯ম–১২শ)', 'Chemistry (Class 9–12)'),
        t('উচ্চতর গণিত (৯ম–১২শ)', 'Higher Mathematics (Class 9–12)'),
        t('জীববিজ্ঞান ও মনোবিজ্ঞান (Class 9–12)', 'Biology & Psychology (Class 9–12)'),
      ],
    },
    humanities: {
      name: t('মানবিক বিভাগ (Class 9–12 / SSC & HSC)', 'Humanities Group (Class 9–12)'),
      classScope: t('৯ম–১০ম (SSC) ও ১১শ–১২শ (HSC)', 'Class 9–10 (SSC) & 11–12 (HSC)'),
      summary: t(
        'SSC ও HSC মানবিক বিভাগের বিশ্লেষণধর্মী সৃজনশীল (CQ) ও বহুনির্বাচনি (MCQ) প্রস্তুতির সম্পূর্ণ পাঠ্যকাঠামো।',
        'Structured curriculum tailored for analytical Creative Questions (CQ) and MCQ mastery across Class 9–12 Humanities.'
      ),
      papersCount: t('১৬+ মানবিক পত্র ও বিষয়', '16+ Humanities Papers'),
      chaptersCount: t('সৃজনশীল ও MCQ ব্যাংক', 'CQ & MCQ Question Bank'),
      compulsory: [
        t('বাংলা, ইংরেজি ও ICT (SSC ও HSC)', 'Bangla, English & ICT (SSC & HSC)'),
        t('সাধারণ গণিত ও সাধারণ বিজ্ঞান (SSC)', 'General Math & General Science (SSC)'),
        t('১০ বছরের বোর্ড প্রশ্ন আর্কাইভ', '10-Year Board Archive'),
      ],
      groupSubjects: [
        t('ইতিহাস ও ইসলামের ইতিহাস ও সংস্কৃতি', 'History & Islamic History (1st & 2nd)'),
        t('পৌরনীতি ও সুশাসন (১ম ও ২য় পত্র)', 'Civics & Good Governance (1st & 2nd)'),
        t('অর্থনীতি ও ভূগোল (৯ম–১২শ)', 'Economics & Geography (Class 9–12)'),
        t('যুক্তিবিদ্যা, সমাজবিজ্ঞান ও মনোবিজ্ঞান', 'Logic, Sociology & Psychology'),
      ],
    },
    'business-studies': {
      name: t('ব্যবসায় শিক্ষা বিভাগ (Class 9–12 / SSC & HSC)', 'Business Studies Group (Class 9–12)'),
      classScope: t('৯ম–১০ম (SSC) ও ১১শ–১২শ (HSC)', 'Class 9–10 (SSC) & 11–12 (HSC)'),
      summary: t(
        'SSC ও HSC হিসাববিজ্ঞান, ফিন্যান্স, ব্যবসায় সংগঠন ও উৎপাদন ব্যবস্থাপনা অনুশীলনের জন্য স্পষ্ট ধাপভিত্তিক প্রস্তুতি।',
        'Step-by-step practice structure for Accounting, Finance, Business Org, Entrepreneurship, and Marketing across Class 9–12.'
      ),
      papersCount: t('১০+ বাণিজ্য পত্র ও বিষয়', '10+ Business Papers'),
      chaptersCount: t('গাণিতিক ও তাত্ত্বিক CQ', 'Numerical & Theory CQ'),
      compulsory: [
        t('বাংলা, ইংরেজি ও ICT (SSC ও HSC)', 'Bangla, English & ICT (SSC & HSC)'),
        t('সাধারণ গণিত, সাধারণ বিজ্ঞান ও BGS (SSC)', 'General Math, Science & BGS (SSC)'),
        t('বোর্ড মান-বণ্টন গাইড', 'Board Marks Distribution Guide'),
      ],
      groupSubjects: [
        t('হিসাববিজ্ঞান (৯ম–১২শ)', 'Accounting (Class 9–12)'),
        t('ব্যবসায় সংগঠন ও ব্যবস্থাপনা / ব্যবসায় উদ্যোগ', 'Business Organization / Entrepreneurship'),
        t('ফিন্যান্স, ব্যাংকিং ও বিমা (১ম ও ২য়)', 'Finance, Banking & Insurance'),
        t('উৎপাদন ব্যবস্থাপনা ও বিপণন (১ম ও ২য়)', 'Production Management & Marketing'),
      ],
    },
  };

  const activeTrack = groupTracks[selectedGroup];

  const practicePillars = [
    {
      icon: Zap,
      index: '01',
      title: t('দ্রুত প্র্যাকটিস ও অধ্যায়ভিত্তিক MCQ', 'Rapid Drill & Chapter MCQ Practice'),
      description: t(
        'কোনো সাবস্ক্রিপশন ছাড়াই ২০ সেকেন্ড টাইমার, কম্বো স্ট্রিক, তাৎক্ষণিক ব্যাখ্যা, ভুল প্রশ্নের পুনরাবৃত্তি ও বুকমার্ক সুবিধা।',
        'Fast-paced rapid drills, instant explanations, wrong-answer queue, and bookmarks — completely free.'
      ),
      to: '/rapid-practice',
    },
    {
      icon: Swords,
      index: '02',
      title: t('লাইভ ব্যাটল রয়্যাল ও ১v১ ডুয়েল', 'Live Battle Royale & 1v1 Duels'),
      description: t(
        'বন্ধুদের রুম কোড পাঠিয়ে রিয়েল-টাইমে একই প্রশ্নে প্রতিযোগিতা করুন এবং তাৎক্ষণিক পডিয়ামে নিজের অবস্থান দেখুন।',
        'Challenge friends head-to-head or in up to 10-player real-time quiz arenas with live standings.'
      ),
      to: '/battle',
    },
    {
      icon: SlidersHorizontal,
      index: '03',
      title: t('নিজে পরীক্ষা তৈরি (Custom Mock Exam)', 'Unlimited Custom Mock Exams'),
      description: t(
        'বিষয়, অধ্যায়, প্রশ্ন সংখ্যা, সময় ও নেগেটিভ মার্কিং নিজে ঠিক করে প্রশ্নব্যাংক বা AI দিয়ে সীমাহীন পরীক্ষা তৈরি করুন।',
        'Configure custom chapter-wise or AI-generated timed exams with OMR palette and negative marking.'
      ),
      to: '/custom-exam',
    },
    {
      icon: Sparkles,
      index: '04',
      title: t('RH Learn AI টিউটর ও ছবি ডাউট সলভার', 'Built-in AI Tutor & Photo Doubt Solver'),
      description: t(
        'গাণিতিক বা তাত্ত্বিক প্রশ্নের ছবি আপলোড করে অথবা চ্যাটে লিখে বাংলা, ইংরেজি বা বাংলিশে ধাপে ধাপে সমাধান পান।',
        'Upload a photo or ask any Class 6–12 doubt for live streaming Bengali, English, or Banglish step-by-step solutions.'
      ),
      to: '/ai-assistant',
    },
    {
      icon: Landmark,
      index: '05',
      title: t('১০ বছরের বোর্ড প্রশ্ন ও শীর্ষ কলেজ টেস্ট', '10-Year Board & Top School/College Bank'),
      description: t(
        '২০১৫–২০২৪ সালের সকল শিক্ষা বোর্ডের প্রশ্ন, অনুশীলনী ও টেস্ট প্রশ্ন — আপনার নির্বাচিত শ্রেণি (৬ষ্ঠ–১২শ) ও বিভাগ অনুযায়ী ফিল্টার করে পড়ুন।',
        '2015–2024 board questions, textbook exercises, and test exams strictly filtered for your selected Class (6–12) and group.'
      ),
      to: '/board-questions',
    },
    {
      icon: Layers,
      index: '06',
      title: t('অফলাইন স্টাডি প্যাক, শিক্ষক ও অভিভাবক পোর্টাল', 'Offline Packs, Teacher & Parent Portals'),
      description: t(
        'ইন্টারনেট ছাড়াই পড়াশোনা, শিক্ষক অ্যাসাইনমেন্ট জমা, অভিভাবকের অগ্রগতি পর্যবেক্ষণ এবং SM-2 ফ্ল্যাশকার্ড ভল্ট।',
        'Download offline study packs, submit teacher assignments, share read-only Parent Portal links, and master SM-2 flashcards.'
      ),
      to: '/parent',
    },
    {
      icon: Wrench,
      index: '07',
      title: t('পমোডোরো, স্টাডি প্ল্যানার, GPA ও ডিকশনারি', 'Pomodoro, Planner, GPA & Glossary'),
      description: t(
        'ফোকাস টাইমার, সাপ্তাহিক স্টাডি রুটিন, SSC/HSC GPA ক্যালকুলেটর, বাংলা–ইংরেজি একাডেমিক ডিকশনারি ও চিত্রভিত্তিক টুলকিট।',
        'Built-in Pomodoro timer, weekly study planner, SSC/HSC GPA calculator, bilingual academic glossary, and STEM diagrams.'
      ),
      to: '/toolkit',
    },
  ];

  return (
    <div className="relative z-10 min-h-screen flex flex-col bg-transparent text-[#1B2420] dark:text-[#F2EFE9]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs sm:text-sm font-medium text-[#315B4D] dark:text-[#D8B878] tracking-wide">
                {t('১০০% বিনামূল্যে ৬ষ্ঠ–১২শ শ্রেণির সম্পূর্ণ প্রস্তুতি · Learn Today. Lead Tomorrow.', '100% Free Class 6–12 NCTB Self-Study Ecosystem · Learn Today. Lead Tomorrow.')}
              </p>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.2] text-[#202824] dark:text-[#F2EFE9] text-balance">
                {t(
                  'কোনো সাবস্ক্রিপশন ছাড়াই Class 6–12-এর পূর্ণাঙ্গ অনুশীলন, ব্যাটল ও AI টিউটর।',
                  'Complete Class 6–12 mock exams, Battle Royale, rapid drills, and AI tutor — 100% free.'
                )}
              </h1>

              <p className="text-base sm:text-lg text-[#202824]/75 dark:text-[#F2EFE9]/75 leading-relaxed max-w-xl">
                {t(
                  'বাংলাদেশের ৬ষ্ঠ থেকে ১২শ শ্রেণির (জুনিয়র, SSC ও HSC) শিক্ষার্থীদের জন্য কাস্টম মক টেস্ট, দ্রুত প্র্যাকটিস, ব্যাটল রয়্যাল, বোর্ড প্রশ্ন ব্যাংক, অফলাইন স্টাডি প্যাক, শিক্ষক ও অভিভাবক পোর্টাল এবং AI টিউটর — সবকিছু চিরতরে ফ্রি।',
                  'Built for Bangladesh Class 6–12 (Junior, SSC & HSC) students: strict class-filtered subjects, custom mock exams, Battle Royale, 10-year board archive, offline study packs, Teacher & Parent portals, and streaming AI tutor.'
                )}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {firebaseUser ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl bg-[#1B3B31] text-white hover:bg-[#2E5A4C] dark:bg-[#D8B878] dark:text-[#0C1411] dark:hover:bg-[#E4C98E] transition-colors min-h-[46px] whitespace-nowrap shrink-0"
                    >
                      <Zap className="w-4 h-4" aria-hidden="true" />
                      <span>{t('ড্যাশবোর্ডে প্রবেশ করুন', 'Open Student Dashboard')}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/subjects"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl border border-[#1B3B31]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#131F1B] text-[#1B2420] dark:text-[#F2EFE9] hover:border-[#1B3B31]/40 dark:hover:border-[#D8B878]/50 transition-colors min-h-[46px] whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="w-4 h-4 text-[#1B3B31] dark:text-[#D8B878]" aria-hidden="true" />
                      <span>{t('আমার বিষয়সমূহ', 'My Subjects')}</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl bg-[#1B3B31] text-white hover:bg-[#2E5A4C] dark:bg-[#D8B878] dark:text-[#0C1411] dark:hover:bg-[#E4C98E] transition-colors min-h-[46px] whitespace-nowrap shrink-0"
                    >
                      <Lock className="w-4 h-4" aria-hidden="true" />
                      <span>{t('লগইন করুন', 'Student Sign In')}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/register"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl border border-[#1B3B31]/20 dark:border-[#D8B878]/35 bg-[#FFFFFF] dark:bg-[#131F1B] text-[#1B2420] dark:text-[#F2EFE9] hover:border-[#1B3B31]/45 dark:hover:border-[#D8B878]/60 transition-colors min-h-[46px] whitespace-nowrap shrink-0"
                    >
                      <UserCheck className="w-4 h-4 text-[#1B3B31] dark:text-[#D8B878]" aria-hidden="true" />
                      <span>{t('নতুন অ্যাকাউন্ট তৈরি করুন', 'Create Free Account')}</span>
                    </Link>
                  </>
                )}
                <Link
                  to="/about"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-xl border border-[#1B3B31]/15 dark:border-white/15 bg-[#FFFFFF]/80 dark:bg-[#131F1B]/80 text-[#1B2420] dark:text-[#F2EFE9] hover:border-[#1B3B31]/40 dark:hover:border-[#D8B878]/50 transition-colors min-h-[46px] whitespace-nowrap shrink-0"
                >
                  <Award className="w-4 h-4 text-[#1B3B31] dark:text-[#D8B878]" aria-hidden="true" />
                  <span>{t('নির্মাতা ও পরিচিতি', 'About & Developer')}</span>
                </Link>
                <PWAInstallButton />
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-2xl border border-[#1B3B31]/14 dark:border-[#D8B878]/20 bg-[#FFFFFF]/92 dark:bg-[#131F1B]/92 backdrop-blur-xs shadow-lg shadow-[#1B3B31]/5 dark:shadow-black/30 p-5 sm:p-7 flex flex-col justify-between space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#1B3B31]/10 dark:border-white/10">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2E5A4C] dark:text-[#D8B878]">
                      {firebaseUser
                        ? t('ভেরিফাইড শিক্ষার্থী ওয়ার্কস্পেস', 'Verified Student Workspace')
                        : t('সুরক্ষিত শিক্ষা প্রবেশাধিকার', 'Protected Student Access Gate')}
                    </p>
                    <p className="text-xs text-[#1B2420]/65 dark:text-[#F2EFE9]/65 mt-0.5">
                      {t('NCTB শ্রেণি ৬ষ্ঠ–১২শ · বিজ্ঞান · মানবিক · ব্যবসায় শিক্ষা', 'NCTB Classes 6–12 · Science · Humanities · Business Studies')}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B31] dark:text-[#D8B878]">
                    {firebaseUser ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{firebaseUser ? t('সক্রিয় সেশন', 'Signed In') : t('লগইন আবশ্যক', 'Login Required')}</span>
                  </span>
                </div>

                <div className="space-y-3">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#1B2420] dark:text-[#F2EFE9]">
                    {firebaseUser
                      ? t('আপনার সম্পূর্ণ লার্নিং পোর্টাল আনলক রয়েছে', 'Your Complete Learning Portal Is Unlocked')
                      : t('বই, অনুশীলন ও AI টিউটর আনলক করতে লগইন করুন', 'Sign In to Unlock Books, Practice & AI Tutor')}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                    {[
                      t('৬ষ্ঠ–১২শ শ্রেণির NCTB পাঠ্যবই ও অধ্যায়', 'Class 6–12 NCTB Books & Chapters'),
                      t('অধ্যায়ভিত্তিক MCQ, CQ ও মডেল টেস্ট', 'Chapter MCQ, CQ & Mock Exams'),
                      t('লাইভ স্টাডি ব্যাটল ও লিডারবোর্ড', 'Live Study Battle & Leaderboard'),
                      t('RH Learn AI টিউটর ও ডাউট সমাধান', 'RH Learn AI Tutor & Solver'),
                      t('১০ বছরের বোর্ড প্রশ্ন ও ভিডিও লেসন', '10-Year Board Bank & Video Lessons'),
                      t('যাচাইকৃত ডিজিটাল সার্টিফিকেট', 'Verified Digital Certificates'),
                    ].map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-2 rounded-xl border border-[#1B3B31]/10 dark:border-white/10 bg-[#F5F2EB]/70 dark:bg-[#0C1411]/70 px-3 py-2.5"
                      >
                        {firebaseUser ? (
                          <CheckCircle2 className="w-4 h-4 text-[#2E5A4C] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-[#1B3B31]/65 dark:text-[#D8B878]/80 shrink-0" aria-hidden="true" />
                        )}
                        <span className="text-[#1B2420]/85 dark:text-[#F2EFE9]/85 leading-snug">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#1B3B31]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 font-mono tabular-nums text-[#1B2420]/70 dark:text-[#F2EFE9]/70">
                    <span>{t('শ্রেণি: ৬ষ্ঠ–১২শ', 'Classes: 6–12')}</span>
                    <span>·</span>
                    <span>{t('নির্মাতা: Md. Humaun Husen Rahi', 'By Md. Humaun Husen Rahi')}</span>
                  </div>
                  <Link
                    to={firebaseUser ? '/dashboard' : '/register'}
                    className="inline-flex items-center gap-1 font-semibold text-[#1B3B31] dark:text-[#D8B878] hover:underline"
                  >
                    <span>
                      {firebaseUser
                        ? t('এখনই শুরু করুন', 'Continue Studying')
                        : t('বিনামূল্যে যোগ দিন', 'Join Free')}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Academic Hierarchy & Class 6–12 Group Explorer */}
        <section className="border-t border-[#1B3B31]/10 dark:border-white/10 bg-[#FFFFFF]/82 dark:bg-[#131F1B]/82 backdrop-blur-xs py-14 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-medium text-[#315B4D] dark:text-[#D8B878]">
                  {t('পাঠ্যক্রম কাঠামো · শ্রেণি (৬–১২) → বিভাগ → বিষয় → অধ্যায় → টপিক', 'Curriculum Hierarchy · Class (6–12) → Group → Subject → Chapter → Topic')}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#202824] dark:text-[#F2EFE9] text-balance">
                  {t('আপনার শ্রেণি ও বিভাগ অনুযায়ী সুবিন্যস্ত পাঠ্যসূচি', 'Curriculum tailored to your Class & Group')}
                </h2>
              </div>

              <div
                role="tablist"
                aria-label={t('বিভাগ নির্বাচন', 'Select Academic Group')}
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 self-start"
              >
                {(
                  [
                    { id: 'general', label: t('৬ষ্ঠ–৮ম (সাধারণ)', 'Class 6–8') },
                    { id: 'science', label: t('বিজ্ঞান', 'Science') },
                    { id: 'humanities', label: t('মানবিক', 'Humanities') },
                    { id: 'business-studies', label: t('ব্যবসায় শিক্ষা', 'Business') },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedGroup === tab.id}
                    onClick={() => setSelectedGroup(tab.id)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                      selectedGroup === tab.id
                        ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                        : 'text-[#202824]/70 dark:text-[#F2EFE9]/70 hover:text-[#202824] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0] dark:bg-[#101714] p-5 sm:p-6 flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#202824]/10 dark:border-white/10">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">
                    <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t('শ্রেণি-নির্দিষ্ট কাঠামো', 'Active Syllabus Tree')}</span>
                  </div>
                  <span className="font-mono text-[11px] font-medium text-[#202824]/65 dark:text-[#F2EFE9]/65">
                    {activeTrack.papersCount}
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[#202824]/55 dark:text-[#F2EFE9]/55">
                      {t('১. শ্রেণি ও বিভাগ স্তর', '1. Class & Group Isolation')}
                    </p>
                    <p className="font-semibold text-sm text-[#202824] dark:text-[#F2EFE9] mt-0.5">
                      {activeTrack.classScope}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[#202824]/55 dark:text-[#F2EFE9]/55">
                      {t('২. বিষয় ও পত্র নির্বাচন', '2. Subject-First Selection')}
                    </p>
                    <p className="font-semibold text-sm text-[#202824] dark:text-[#F2EFE9] mt-0.5">
                      {activeTrack.groupSubjects[0]} · {activeTrack.compulsory[0]}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-[#202824]/55 dark:text-[#F2EFE9]/55">
                      {t('৩. অনুশীলন ও মূল্যায়ন স্তর', '3. Board, MCQ & CQ Separation')}
                    </p>
                    <p className="font-semibold text-sm text-[#202824] dark:text-[#F2EFE9] mt-0.5">
                      {activeTrack.chaptersCount}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 leading-relaxed pt-1">
                  {t(
                    'লগইন করার পর অন্য শ্রেণি বা অন্য বিভাগের অপ্রাসঙ্গিক বিষয় আর দেখাবে না।',
                    'Once signed in, subjects, board questions, and battles strictly match your registered class and group.'
                  )}
                </p>
              </div>

              <div className="lg:col-span-7 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0] dark:bg-[#101714] p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-bold text-[#202824] dark:text-[#F2EFE9]">
                    {activeTrack.name}
                  </h3>
                  <p className="text-sm text-[#202824]/75 dark:text-[#F2EFE9]/75 leading-relaxed">
                    {activeTrack.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[#202824]/10 dark:border-white/10">
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                      {t('আবশ্যিক ও মূল বিষয়সমূহ', 'Core & Compulsory Subjects')}
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#202824]/85 dark:text-[#F2EFE9]/85">
                      {activeTrack.compulsory.map((subj) => (
                        <li key={subj}>{subj}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                      {t('বিভাগভিত্তিক ও অনুশীলন বিষয়', 'Group & Practice Subjects')}
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#202824]/85 dark:text-[#F2EFE9]/85">
                      {activeTrack.groupSubjects.map((subj) => (
                        <li key={subj}>{subj}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#202824]/10 dark:border-white/10 text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                  <span>
                    {t('Class 6–12 স্ট্রিক্ট ফিল্টারিং: নির্বাচিত শ্রেণি অনুযায়ী সব কন্টেন্ট প্রদর্শিত হয়', 'Strict Class 6–12 Filtering: Only your active class & group content is shown')}
                  </span>
                  <Link
                    to={firebaseUser ? '/subjects' : '/login?next=%2Fsubjects'}
                    className="font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline whitespace-nowrap"
                  >
                    {firebaseUser ? t('সম্পূর্ণ তালিকা দেখুন', 'Explore curriculum') : t('লগইন করে দেখুন', 'Sign in to explore')}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Learning Features */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#202824] dark:text-[#F2EFE9] text-balance">
              {t('দৈনন্দিন অনুশীলন ও মূল্যায়ন ব্যবস্থা', 'Daily practice and assessment tools')}
            </h2>
            <p className="text-sm sm:text-base text-[#202824]/75 dark:text-[#F2EFE9]/75">
              {t(
                'লগইন করার পর সব শিক্ষা ফিচার আনলক হয় — অপ্রয়োজনীয় বিজ্ঞাপন ছাড়াই প্রতিটি শিক্ষার্থীর জন্য স্পষ্ট অনুশীলন পরিবেশ।',
                'Sign in to unlock focused study tools built without intrusive ads or unnecessary distractions.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {practicePillars.map((pillar) => {
              const Icon = pillar.icon;
              const targetUrl = firebaseUser
                ? pillar.to
                : `/login?next=${encodeURIComponent(pillar.to)}`;
              return (
                <Link
                  key={pillar.index}
                  to={targetUrl}
                  className="rounded-2xl border border-[#1B3B31]/12 dark:border-white/12 bg-[#FFFFFF]/92 dark:bg-[#131F1B]/92 backdrop-blur-xs p-6 space-y-3 hover:border-[#1B3B31]/40 dark:hover:border-[#D8B878]/50 hover:shadow-md transition-all block"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-[#315B4D] dark:text-[#D8B878]">
                      {pillar.index}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {!firebaseUser && (
                        <Lock className="w-3.5 h-3.5 text-[#1B2420]/45 dark:text-[#F2EFE9]/45" aria-hidden="true" />
                      )}
                      <Icon className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#202824] dark:text-[#F2EFE9]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#202824]/75 dark:text-[#F2EFE9]/75 leading-relaxed">
                    {pillar.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Free-First & Security Commitment */}
        <section className="border-t border-[#202824]/10 dark:border-white/10 bg-[#203A32] text-white py-12 sm:py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#D8B878]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>{t('Free-First শিক্ষা অঙ্গীকার', 'Free-First Educational Pledge')}</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-white text-balance">
                {t(
                  'মূল শিক্ষা ও অনুশীলন ৬ষ্ঠ–১২শ শ্রেণির সবার জন্য চিরতরে উন্মুক্ত',
                  'Core learning and practice remain free for every Class 6–12 student'
                )}
              </h2>
              <p className="text-sm text-white/80 leading-relaxed">
                {t(
                  'কোনো বাধ্যতামূলক সাবস্ক্রিপশন ছাড়াই আপনার প্রোফাইল, অনুশীলনের ইতিহাস ও শ্রেণি-ভিত্তিক অগ্রগতি নিরাপদভাবে সংরক্ষিত থাকবে।',
                  'Your profile, practice history, and per-class progress reports stay securely stored without mandatory paywalls.'
                )}
              </p>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center justify-center px-5 py-3 text-sm font-semibold rounded-lg bg-[#D8B878] text-[#101714] hover:bg-[#E4C98E] transition-colors min-h-[44px] whitespace-nowrap shrink-0"
            >
              {t('অ্যাকাউন্ট তৈরি করুন', 'Create Free Account')}
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
