import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Code2,
  Compass,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_DEVELOPER_PROFILE } from '../data/developerProfile';
import { fetchDeveloperProfile } from '../services/firestoreService';
import { DeveloperProfileConfig } from '../types';

export function AboutDeveloperPage() {
  const { lang, t } = useLanguage();
  const { firebaseUser } = useAuth();
  const [devProfile, setDevProfile] = useState<DeveloperProfileConfig>(DEFAULT_DEVELOPER_PROFILE);

  useEffect(() => {
    let active = true;
    fetchDeveloperProfile()
      .then((res) => {
        if (active && res) setDevProfile(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="relative z-10 min-h-screen flex flex-col bg-transparent text-[#1B2420] dark:text-[#F2EFE9]">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
        {/* Hero Identity Header */}
        <section className="rounded-3xl border border-[#1B3B31]/12 dark:border-[#D8B878]/20 bg-[#FFFFFF]/92 dark:bg-[#131F1B]/92 backdrop-blur-xs p-6 sm:p-10 shadow-sm space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2E5A4C] dark:text-[#D8B878]">
                {devProfile.platformName} · {devProfile.tagline}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B2420] dark:text-[#F2EFE9] text-balance">
                {t('RH Learn পরিচিতি ও নির্মাতা', 'About RH Learn & Developer')}
              </h1>
              <p className="text-sm sm:text-base text-[#1B2420]/75 dark:text-[#F2EFE9]/75 leading-relaxed">
                {lang === 'bn' ? devProfile.shortBioBn : devProfile.shortBioEn}
              </p>
            </div>

            <div className="rounded-2xl border border-[#1B3B31]/15 dark:border-[#D8B878]/25 bg-[#F5F2EB] dark:bg-[#0C1411] p-5 sm:p-6 min-w-[260px] space-y-2.5 shrink-0">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1B3B31] dark:text-[#D8B878]">
                <Code2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('প্রতিষ্ঠাতা ও ডেভেলপার', 'Founder & Developer')}</span>
              </div>
              <p className="font-display text-xl font-bold text-[#1B2420] dark:text-[#F2EFE9]">
                {devProfile.developerName}
              </p>
              <p className="text-xs text-[#1B2420]/70 dark:text-[#F2EFE9]/70">
                {lang === 'bn' ? devProfile.roleTitleBn : devProfile.roleTitleEn}
              </p>
              <p className="pt-2 border-t border-[#1B3B31]/10 dark:border-white/10 font-mono text-[11px] text-[#2E5A4C] dark:text-[#D8B878]">
                {devProfile.platformName} · {devProfile.tagline}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {firebaseUser ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411] text-sm font-semibold min-h-[44px]"
              >
                <span>{t('শিক্ষার্থী ড্যাশবোর্ডে যান', 'Go to Student Dashboard')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411] text-sm font-semibold min-h-[44px]"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>{t('লগইন করুন', 'Sign In')}</span>
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#1B3B31]/20 dark:border-[#D8B878]/35 text-sm font-semibold min-h-[44px]"
                >
                  <span>{t('ফ্রি অ্যাকাউন্ট তৈরি করুন', 'Create Free Account')}</span>
                </Link>
              </>
            )}
            <Link
              to="/verify"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#1B3B31]/15 dark:border-white/15 text-sm font-medium min-h-[44px]"
            >
              <Award className="w-4 h-4 text-[#1B3B31] dark:text-[#D8B878]" aria-hidden="true" />
              <span>{t('সার্টিফিকেট যাচাই করুন', 'Verify Certificate')}</span>
            </Link>
          </div>
        </section>

        {/* Mission, Vision & Platform Pillars */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article className="rounded-2xl border border-[#1B3B31]/12 dark:border-white/12 bg-[#FFFFFF]/92 dark:bg-[#131F1B]/92 p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#2E5A4C] dark:text-[#D8B878]">
              <Target className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('আমাদের লক্ষ্য (Mission)', 'Our Mission')}</span>
            </div>
            <h2 className="font-display text-xl font-bold">
              {t('সবার জন্য মানসম্মত ও মুক্ত ডিজিটাল শিক্ষা', 'Structured & Free Education for All')}
            </h2>
            <p className="text-sm text-[#1B2420]/75 dark:text-[#F2EFE9]/75 leading-relaxed">
              {lang === 'bn' ? devProfile.missionBn : devProfile.missionEn}
            </p>
          </article>

          <article className="rounded-2xl border border-[#1B3B31]/12 dark:border-white/12 bg-[#FFFFFF]/92 dark:bg-[#131F1B]/92 p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#2E5A4C] dark:text-[#D8B878]">
              <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('আমাদের দৃষ্টিভঙ্গি (Vision)', 'Our Vision')}</span>
            </div>
            <h2 className="font-display text-xl font-bold">
              {t('আত্মবিশ্বাসী ও দক্ষ শিক্ষার্থী প্রজন্ম গড়ে তোলা', 'Empowering Tomorrow’s Leaders')}
            </h2>
            <p className="text-sm text-[#1B2420]/75 dark:text-[#F2EFE9]/75 leading-relaxed">
              {lang === 'bn' ? devProfile.visionBn : devProfile.visionEn}
            </p>
          </article>
        </section>

        {/* Educational Scope & Verified Privacy Note */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-[#1B3B31]/12 dark:border-white/12 bg-[#FFFFFF]/92 dark:bg-[#131F1B]/92 p-6 space-y-2.5">
            <BookOpen className="w-5 h-5 text-[#1B3B31] dark:text-[#D8B878]" aria-hidden="true" />
            <h3 className="font-display text-base font-bold">
              {t('শ্রেণি ৬ষ্ঠ–১২শ NCTB কাঠামো', 'Class 6–12 NCTB Architecture')}
            </h3>
            <p className="text-xs sm:text-sm text-[#1B2420]/75 dark:text-[#F2EFE9]/75 leading-relaxed">
              {t(
                '৬ষ্ঠ–৮ম সাধারণ, ৯ম–১০ম (SSC) এবং ১১শ–১২শ (HSC)-এর বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা বিভাগের বিষয়ভিত্তিক প্রস্তুতি।',
                'Organized coverage for Class 6–8 General, SSC (9–10), and HSC (11–12) Science, Humanities, and Business Studies.'
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-[#1B3B31]/12 dark:border-white/12 bg-[#FFFFFF]/92 dark:bg-[#131F1B]/92 p-6 space-y-2.5">
            <Sparkles className="w-5 h-5 text-[#1B3B31] dark:text-[#D8B878]" aria-hidden="true" />
            <h3 className="font-display text-base font-bold">
              {t('AI শিক্ষা সহায়তা ও মূল্যায়ন', 'AI Tutor & Digital Certificates')}
            </h3>
            <p className="text-xs sm:text-sm text-[#1B2420]/75 dark:text-[#F2EFE9]/75 leading-relaxed">
              {t(
                'ধাপে ধাপে বাংলা ও ইংরেজি ব্যাখ্যা, কাস্টম মক টেস্ট এবং পাঠ সম্পন্ন করলে যাচাইকৃত ডিজিটাল সার্টিফিকেট।',
                'Step-by-step bilingual explanations, custom mock tests, and verifiable digital certificates upon real course completion.'
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-[#1B3B31]/12 dark:border-white/12 bg-[#FFFFFF]/92 dark:bg-[#131F1B]/92 p-6 space-y-2.5">
            <ShieldCheck className="w-5 h-5 text-[#1B3B31] dark:text-[#D8B878]" aria-hidden="true" />
            <h3 className="font-display text-base font-bold">
              {t('তথ্য সুরক্ষা ও গোপনীয়তা', 'Security & Privacy')}
            </h3>
            <p className="text-xs sm:text-sm text-[#1B2420]/75 dark:text-[#F2EFE9]/75 leading-relaxed">
              {lang === 'bn' ? devProfile.publicContactNoteBn : devProfile.publicContactNoteEn}
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
