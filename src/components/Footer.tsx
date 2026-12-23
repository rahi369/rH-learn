import React from 'react';
import { Link } from 'react-router-dom';
import { Sun, Moon, Globe } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PwaControls';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { AUTHORIZED_FOUNDER_NAME, PLATFORM_TAGLINE } from '../data/developerProfile';

export function Footer() {
  const { lang, toggleLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { firebaseUser } = useAuth();

  return (
    <footer className="border-t border-[#1B3B31]/10 dark:border-white/10 bg-[#FFFFFF]/90 dark:bg-[#131F1B]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-[#1B3B31]/10 dark:border-white/10">
          <div className="md:col-span-2 space-y-3">
            <BrandLogo size="md" />
            <p className="text-sm text-[#1B2420]/75 dark:text-[#F2EFE9]/75 max-w-md leading-relaxed">
              {t(
                `${PLATFORM_TAGLINE} বাংলাদেশের ৬ষ্ঠ থেকে ১২শ শ্রেণির (জুনিয়র, SSC ও HSC) শিক্ষার্থীদের জন্য বিনামূল্যের, মানসম্মত ও নিরাপদ শিক্ষামূলক প্ল্যাটফর্ম।`,
                `${PLATFORM_TAGLINE} A 100% free, structured, and secure NCTB educational platform for Class 6–12 students in Bangladesh.`
              )}
            </p>
            <p className="text-xs font-medium text-[#1B3B31] dark:text-[#D8B878]">
              {t(
                `প্রতিষ্ঠাতা ও ডেভেলপার: ${AUTHORIZED_FOUNDER_NAME}`,
                `Founder & Developer: ${AUTHORIZED_FOUNDER_NAME}`
              )}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#1B3B31]/15 dark:border-white/15 text-[#1B2420] dark:text-[#F2EFE9] hover:bg-[#F5F2EB] dark:hover:bg-white/5 transition-colors min-h-[38px] whitespace-nowrap shrink-0"
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#1B3B31]/15 dark:border-white/15 text-[#1B2420] dark:text-[#F2EFE9] hover:bg-[#F5F2EB] dark:hover:bg-white/5 transition-colors min-h-[38px] whitespace-nowrap shrink-0"
              >
                {theme === 'light' ? (
                  <>
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('ডার্ক মোড', 'Dark Mode')}</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('লাইট মোড', 'Light Mode')}</span>
                  </>
                )}
              </button>
              <PWAInstallButton compact />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#1B2420] dark:text-[#F2EFE9]">
              {t('শিক্ষা কার্যক্রম', 'Learning')}
            </h3>
            <ul className="space-y-2 text-sm text-[#1B2420]/70 dark:text-[#F2EFE9]/70">
              <li>
                <Link
                  to={firebaseUser ? '/subjects' : '/login?next=%2Fsubjects'}
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] transition-colors"
                >
                  {t('পাঠ্যক্রম ও বিষয় (৬ষ্ঠ–১২শ)', 'Subjects & Syllabus (6–12)')}
                </Link>
              </li>
              <li>
                <Link
                  to={firebaseUser ? '/practice' : '/login?next=%2Fpractice'}
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] transition-colors"
                >
                  {t('MCQ অনুশীলন', 'MCQ Practice')}
                </Link>
              </li>
              <li>
                <Link
                  to={firebaseUser ? '/cq' : '/login?next=%2Fcq'}
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] transition-colors"
                >
                  {t('CQ সৃজনশীল অনুশীলন', 'CQ Practice')}
                </Link>
              </li>
              <li>
                <Link
                  to={firebaseUser ? '/certificates' : '/verify'}
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] transition-colors"
                >
                  {firebaseUser ? t('ডিজিটাল সার্টিফিকেট', 'Digital Certificates') : t('সার্টিফিকেট যাচাই', 'Verify Certificate')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#1B2420] dark:text-[#F2EFE9]">
              {t('প্ল্যাটফর্ম', 'Platform')}
            </h3>
            <ul className="space-y-2 text-sm text-[#1B2420]/70 dark:text-[#F2EFE9]/70">
              <li>
                <Link
                  to={firebaseUser ? '/dashboard' : '/login'}
                  className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] transition-colors"
                >
                  {firebaseUser ? t('শিক্ষার্থী ড্যাশবোর্ড', 'Student Dashboard') : t('শিক্ষার্থী লগইন', 'Student Sign In')}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] transition-colors">
                  {t('RH Learn ও নির্মাতা', 'About & Developer')}
                </Link>
              </li>
              <li>
                <Link to="/verify" className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] transition-colors">
                  {t('সার্টিফিকেট যাচাই', 'Certificate Verification')}
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#1B3B31] dark:hover:text-[#D8B878] transition-colors">
                  {t('গোপনীয়তা নীতি', 'Privacy Policy')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#1B2420]/60 dark:text-[#F2EFE9]/60">
          <p>
            © {new Date().getFullYear()} RH Learn · {t(`নির্মাতা: ${AUTHORIZED_FOUNDER_NAME}`, `Developed by ${AUTHORIZED_FOUNDER_NAME}`)}
          </p>
          <p>
            {t('বাংলাদেশের ৬ষ্ঠ–১২শ শ্রেণির শিক্ষার্থীদের জন্য নির্মিত · NCTB কাঠামো অনুসৃত', 'Built for Class 6–12 Students in Bangladesh · NCTB Aligned Structure')}
          </p>
        </div>
      </div>
    </footer>
  );
}
