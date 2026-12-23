import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PwaControls';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useModalOverlayLock } from '../hooks/useModalOverlayLock';

export function Navbar() {
  const { t } = useLanguage();
  const { firebaseUser } = useAuth();
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useModalOverlayLock(mobileMenuOpen, () => setMobileMenuOpen(false), {
    lockRoot: true,
    closeOnDesktopWidth: 768,
  });

  const mobileNavItems = firebaseUser
    ? [
        { path: '/dashboard', label: t('ড্যাশবোর্ড', 'Dashboard') },
        { path: '/subjects', label: t('বিষয় ও বইসমূহ', 'Subjects & Books') },
        { path: '/rapid-practice', label: t('দ্রুত প্র্যাকটিস', 'Rapid Practice') },
        { path: '/battle', label: t('ব্যাটল রয়্যাল ও ১v১ ডুয়েল', 'Battle Royale & 1v1') },
        { path: '/custom-exam', label: t('নিজে পরীক্ষা তৈরি', 'Custom Mock Exam') },
        { path: '/ai-assistant', label: t('AI টিউটর ও সমাধান', 'AI Study Tutor') },
        { path: '/board-questions', label: t('বোর্ড প্রশ্ন', 'Board Bank') },
        { path: '/certificates', label: t('সার্টিফিকেট', 'Certificates') },
        { path: '/verify', label: t('সার্টিফিকেট যাচাই', 'Verify Certificate') },
        { path: '/about', label: t('RH Learn ও নির্মাতা', 'About & Developer') },
      ]
    : [
        { path: '/', label: t('হোম', 'Home') },
        { path: '/about', label: t('RH Learn ও নির্মাতা', 'About & Developer') },
        { path: '/verify', label: t('সার্টিফিকেট যাচাই', 'Verify Certificate') },
        { path: '/privacy', label: t('প্রাইভেসি নীতি', 'Privacy Policy') },
        { path: '/login', label: t('লগইন করুন', 'Sign In') },
        { path: '/register', label: t('নতুন অ্যাকাউন্ট', 'Create Account') },
      ];

  const mobileDrawerPortal =
    mobileMenuOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t('মোবাইল নেভিগেশন মেনু', 'Mobile navigation menu')}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onTouchMove={(e) => e.stopPropagation()}
            className="fixed inset-0 z-[100] md:hidden bg-[#0B1410]/60 backdrop-blur-[3px] flex justify-start touch-none overscroll-none select-none"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-[84vw] max-w-xs h-full bg-[#FFFFFF] dark:bg-[#131F1B] border-r border-[#1B3B31]/15 dark:border-[#D8B878]/20 shadow-2xl flex flex-col touch-auto select-text"
            >
              <div className="h-16 px-4 flex items-center justify-between border-b border-[#1B3B31]/10 dark:border-white/10 shrink-0">
                <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                  <BrandLogo size="sm" />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label={t('মেনু বন্ধ করুন', 'Close menu')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#1B3B31]/15 dark:border-white/15 text-xs font-semibold text-[#1B2420] dark:text-[#F2EFE9] hover:bg-black/5 dark:hover:bg-white/10 min-h-[38px]"
                >
                  <X className="w-4 h-4" />
                  <span>{t('বন্ধ', 'Close')}</span>
                </button>
              </div>

              <nav
                aria-label={t('মোবাইল মেনু লিংক', 'Mobile menu links')}
                className="flex-1 overflow-y-auto overscroll-contain touch-pan-y px-3 py-4 space-y-1.5"
              >
                {mobileNavItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center min-h-[44px] px-3.5 rounded-xl text-sm font-medium transition-colors ${
                      pathname === item.path
                        ? 'bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411] font-semibold'
                        : 'text-[#1B2420] dark:text-[#F2EFE9] hover:bg-[#F5F2EB] dark:hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>

              <div className="p-4 border-t border-[#1B3B31]/10 dark:border-white/10 space-y-2.5 shrink-0 bg-[#F5F2EB]/60 dark:bg-[#0C1411]/60">
                <PWAInstallButton fullWidth />
                <Link
                  to={firebaseUser ? '/dashboard' : '/login'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411]"
                >
                  {firebaseUser ? t('ড্যাশবোর্ড', 'Dashboard') : t('লগইন করুন', 'Sign In')}
                </Link>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#1B3B31]/10 dark:border-white/10 bg-[#F5F2EB]/88 dark:bg-[#0C1411]/88 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 md:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            aria-label="RH Learn Home"
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B31] dark:focus-visible:outline-[#D8B878] rounded-md shrink-0"
          >
            <BrandLogo size="md" />
          </Link>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label={t('প্রধান নেভিগেশন', 'Primary navigation')}
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#1B2420]/80 dark:text-[#F2EFE9]/80"
          >
            {firebaseUser ? (
              <>
                <Link
                  to="/subjects"
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  {t('বিষয়সমূহ', 'Subjects')}
                </Link>
                <Link
                  to="/rapid-practice"
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  {t('দ্রুত প্র্যাকটিস', 'Rapid Drill')}
                </Link>
                <Link
                  to="/custom-exam"
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  {t('মক টেস্ট', 'Mock Exam')}
                </Link>
                <Link
                  to="/ai-assistant"
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  {t('AI টিউটর', 'AI Tutor')}
                </Link>
                <Link
                  to="/verify"
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  {t('সার্টিফিকেট যাচাই', 'Verify')}
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/"
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  {t('হোম', 'Home')}
                </Link>
                <Link
                  to="/about"
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  {t('নির্মাতা ও পরিচিতি', 'About & Developer')}
                </Link>
                <Link
                  to="/verify"
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  {t('সার্টিফিকেট যাচাই', 'Verify Certificate')}
                </Link>
                <Link
                  to="/privacy"
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  {t('প্রাইভেসি', 'Privacy')}
                </Link>
                <Link
                  to="/register"
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  {t('সাইন আপ', 'Sign Up')}
                </Link>
              </>
            )}
          </nav>

          {/* Zone 3: Primary action + mobile menu trigger + corner Download App */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {firebaseUser ? (
              <Link
                to="/dashboard"
                className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg bg-[#1B3B31] text-white hover:bg-[#2E5A4C] dark:bg-[#D8B878] dark:text-[#0C1411] dark:hover:bg-[#E4C98E] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                {t('ড্যাশবোর্ড', 'Dashboard')}
              </Link>
            ) : (
              <Link
                to="/login"
                className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg bg-[#1B3B31] text-white hover:bg-[#2E5A4C] dark:bg-[#D8B878] dark:text-[#0C1411] dark:hover:bg-[#E4C98E] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                {t('লগইন করুন', 'Sign In')}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={t('মেনু খুলুন', 'Toggle menu')}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#1B3B31]/15 dark:border-white/15 text-[#1B2420] dark:text-[#F2EFE9] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <PWAInstallButton compact />
          </div>
        </div>
      </header>

      {mobileDrawerPortal}
    </>
  );
}
