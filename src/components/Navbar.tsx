import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PwaControls';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { t } = useLanguage();
  const { firebaseUser } = useAuth();
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/95 dark:bg-[#101714]/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 md:gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          aria-label="RH Learn Home"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#203A32] dark:focus-visible:outline-[#D8B878] rounded-md"
        >
          <BrandLogo size="md" />
        </Link>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label={t('প্রধান নেভিগেশন', 'Primary navigation')}
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#202824]/80 dark:text-[#F2EFE9]/80"
        >
          <Link
            to="/rapid-practice"
            className="hover:text-[#203A32] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t('দ্রুত প্র্যাকটিস', 'Rapid Drill')}
          </Link>
          <Link
            to="/battle"
            className="hover:text-[#203A32] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t('ব্যাটল রয়্যাল', 'Battle Royale')}
          </Link>
          <Link
            to="/custom-exam"
            className="hover:text-[#203A32] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t('কাস্টম পরীক্ষা', 'Custom Exam')}
          </Link>
          <Link
            to="/ai-assistant"
            className="hover:text-[#203A32] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t('AI টিউটর', 'AI Tutor')}
          </Link>
          <Link
            to="/board-questions"
            className="hover:text-[#203A32] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t('বোর্ড প্রশ্ন', 'Board Bank')}
          </Link>
        </nav>

        {/* Zone 3: 1 primary action + mobile menu trigger + corner Download App */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {firebaseUser ? (
            <Link
              to="/dashboard"
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg bg-[#203A32] text-white hover:bg-[#315B4D] dark:bg-[#D8B878] dark:text-[#101714] dark:hover:bg-[#E4C98E] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {t('ড্যাশবোর্ড', 'Dashboard')}
            </Link>
          ) : (
            <Link
              to="/login"
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg bg-[#203A32] text-white hover:bg-[#315B4D] dark:bg-[#D8B878] dark:text-[#101714] dark:hover:bg-[#E4C98E] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {t('লগইন করুন', 'Sign In')}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={t('মেনু খুলুন', 'Toggle menu')}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#202824]/15 dark:border-white/15 text-[#202824] dark:text-[#F2EFE9] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <PWAInstallButton compact />
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] px-4 py-4 space-y-1.5 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain shadow-lg">
          <Link
            to="/rapid-practice"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium transition-colors ${
              pathname === '/rapid-practice'
                ? 'bg-[#203A32]/10 text-[#203A32] dark:bg-[#D8B878]/15 dark:text-[#D8B878] font-semibold'
                : 'text-[#202824] dark:text-[#F2EFE9] hover:bg-[#F7F5F0] dark:hover:bg-white/5'
            }`}
          >
            {t('দ্রুত প্র্যাকটিস', 'Rapid Practice')}
          </Link>
          <Link
            to="/battle"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#202824] dark:text-[#F2EFE9] hover:bg-[#F7F5F0] dark:hover:bg-white/5"
          >
            {t('ব্যাটল রয়্যাল ও ১v১ ডুয়েল', 'Battle Royale & 1v1')}
          </Link>
          <Link
            to="/custom-exam"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#202824] dark:text-[#F2EFE9] hover:bg-[#F7F5F0] dark:hover:bg-white/5"
          >
            {t('নিজে পরীক্ষা তৈরি', 'Custom Mock Exam')}
          </Link>
          <Link
            to="/flashcards"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#202824] dark:text-[#F2EFE9] hover:bg-[#F7F5F0] dark:hover:bg-white/5"
          >
            {t('ফ্ল্যাশকার্ড ও সূত্র ভল্ট', 'Flashcards & Formulas')}
          </Link>
          <Link
            to="/ai-assistant"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#202824] dark:text-[#F2EFE9] hover:bg-[#F7F5F0] dark:hover:bg-white/5"
          >
            {t('AI টিউটর ও সমাধান', 'AI Study Tutor')}
          </Link>
          <Link
            to="/subjects"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#202824] dark:text-[#F2EFE9] hover:bg-[#F7F5F0] dark:hover:bg-white/5"
          >
            {t('বিষয়সমূহ', 'Subjects')}
          </Link>
          <Link
            to="/board-questions"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#202824] dark:text-[#F2EFE9] hover:bg-[#F7F5F0] dark:hover:bg-white/5"
          >
            {t('বোর্ড প্রশ্ন', 'Board Bank')}
          </Link>
          <Link
            to="/leaderboard"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#202824] dark:text-[#F2EFE9] hover:bg-[#F7F5F0] dark:hover:bg-white/5"
          >
            {t('লিডারবোর্ড', 'Leaderboard')}
          </Link>
          <Link
            to="/toolkit"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#202824] dark:text-[#F2EFE9] hover:bg-[#F7F5F0] dark:hover:bg-white/5"
          >
            {t('স্টাডি টুলকিট (ফোকাস ও GPA)', 'Study Toolkit (Focus & GPA)')}
          </Link>
          <div className="pt-2 border-t border-[#202824]/10 dark:border-white/10 space-y-2">
            <PWAInstallButton fullWidth />
            <Link
              to={firebaseUser ? '/dashboard' : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]"
            >
              {firebaseUser ? t('ড্যাশবোর্ড', 'Dashboard') : t('লগইন করুন', 'Sign In')}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
