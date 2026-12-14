import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useLanguage } from '../context/LanguageContext';

export function PrivacyPolicyPage() {
  const { t } = useLanguage();

  return (
    <div className="relative z-10 min-h-screen flex flex-col bg-transparent text-[#1B2420] dark:text-[#F2EFE9]">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold">
            {t('গোপনীয়তা নীতি', 'Privacy Policy')}
          </h1>
          <p className="text-sm text-[#1B2420]/70 dark:text-[#F2EFE9]/70">
            {t(
              'RH Learn শিক্ষার্থীদের ব্যক্তিগত তথ্যের সর্বোচ্চ সুরক্ষা নিশ্চিত করতে প্রতিশ্রুতিবদ্ধ।',
              'RH Learn is committed to protecting student privacy with strict data minimization.'
            )}
          </p>
        </div>

        <section className="rounded-2xl border border-[#1B3B31]/12 dark:border-white/12 bg-[#FFFFFF]/92 dark:bg-[#131F1B]/92 backdrop-blur-xs p-6 space-y-4 text-sm leading-relaxed text-[#1B2420]/85 dark:text-[#F2EFE9]/85">
          <h2 className="font-display text-lg font-semibold text-[#202824] dark:text-[#F2EFE9]">
            {t('১. সংগৃহীত তথ্য', '1. Information We Collect')}
          </h2>
          <p>
            {t(
              'আমরা কেবল শিক্ষাগত প্রোফাইলের জন্য প্রয়োজনীয় তথ্য সংগ্রহ করি: পূর্ণ নাম, ইমেইল, কলেজের নাম, শিক্ষা বোর্ড, শিক্ষাবর্ষ, HSC বিভাগ এবং নির্বাচিত বিষয়সমূহ। অপ্রয়োজনীয় সংবেদনশীল ব্যক্তিগত তথ্য সংগ্রহ করা হয় না।',
              'We collect only academic profile essentials: full name, email address, college name, education board, academic year, HSC group, and selected subjects. Unnecessary sensitive personal information is never collected.'
            )}
          </p>

          <h2 className="font-display text-lg font-semibold text-[#202824] dark:text-[#F2EFE9]">
            {t('২. তথ্যের ব্যবহার ও সুরক্ষা', '2. Data Usage & Security')}
          </h2>
          <p>
            {t(
              'আপনার অনুশীলন ইতিহাস, বুকমার্ক এবং পরীক্ষার ফলাফল কেবল আপনার ব্যক্তিগত ড্যাশবোর্ড ও অগ্রগতি বিশ্লেষণের জন্য ব্যবহৃত হয়। কোনো শিক্ষার্থীর ব্যক্তিগত তথ্য অন্য শিক্ষার্থীর কাছে প্রদর্শন করা হয় না।',
              'Your practice history, bookmarks, and exam records are strictly scoped to your authenticated account for personal progress tracking and are never exposed to other students.'
            )}
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
