import React from 'react';
import { Link } from 'react-router-dom';
import { Sun, Moon, Globe } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PwaControls';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export function Footer() {
  const { lang, toggleLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <footer className="border-t border-[#1B3B31]/10 dark:border-white/10 bg-[#FFFFFF]/90 dark:bg-[#131F1B]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-[#202824]/10 dark:border-white/10">
          <div className="md:col-span-2 space-y-3">
            <BrandLogo size="md" />
            <p className="text-sm text-[#202824]/75 dark:text-[#F2EFE9]/75 max-w-md leading-relaxed">
              {t(
                'Learn Today. Lead Tomorrow. বাংলাদেশের ৬ষ্ঠ থেকে ১২শ শ্রেণির (জুনিয়র, SSC ও HSC) শিক্ষার্থীদের জন্য বিনামূল্যের, মানসম্মত ও নিরাপদ শিক্ষামূলক প্ল্যাটফর্ম।',
                'Learn Today. Lead Tomorrow. A 100% free, structured, and secure NCTB educational platform for Class 6–12 students in Bangladesh.'
              )}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#202824]/15 dark:border-white/15 text-[#202824] dark:text-[#F2EFE9] hover:bg-[#F7F5F0] dark:hover:bg-white/5 transition-colors min-h-[36px] whitespace-nowrap shrink-0"
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#202824]/15 dark:border-white/15 text-[#202824] dark:text-[#F2EFE9] hover:bg-[#F7F5F0] dark:hover:bg-white/5 transition-colors min-h-[36px] whitespace-nowrap shrink-0"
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
            <h3 className="text-sm font-semibold text-[#202824] dark:text-[#F2EFE9]">
              {t('শিক্ষা কার্যক্রম', 'Learning')}
            </h3>
            <ul className="space-y-2 text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
              <li>
                <Link to="/subjects" className="hover:text-[#203A32] dark:hover:text-[#D8B878] transition-colors">
                  {t('পাঠ্যক্রম ও বিষয় (৬ষ্ঠ–১২শ)', 'Subjects & Syllabus (6–12)')}
                </Link>
              </li>
              <li>
                <Link to="/practice" className="hover:text-[#203A32] dark:hover:text-[#D8B878] transition-colors">
                  {t('MCQ অনুশীলন', 'MCQ Practice')}
                </Link>
              </li>
              <li>
                <Link to="/cq" className="hover:text-[#203A32] dark:hover:text-[#D8B878] transition-colors">
                  {t('CQ সৃজনশীল অনুশীলন', 'CQ Practice')}
                </Link>
              </li>
              <li>
                <Link to="/exams" className="hover:text-[#203A32] dark:hover:text-[#D8B878] transition-colors">
                  {t('মডেল টেস্ট', 'Model Tests')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#202824] dark:text-[#F2EFE9]">
              {t('প্ল্যাটফর্ম', 'Platform')}
            </h3>
            <ul className="space-y-2 text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
              <li>
                <Link to="/dashboard" className="hover:text-[#203A32] dark:hover:text-[#D8B878] transition-colors">
                  {t('শিক্ষার্থী ড্যাশবোর্ড', 'Student Dashboard')}
                </Link>
              </li>
              <li>
                <Link to="/parent" className="hover:text-[#203A32] dark:hover:text-[#D8B878] transition-colors">
                  {t('অভিভাবক পোর্টাল', 'Parent Portal')}
                </Link>
              </li>
              <li>
                <Link to="/support" className="hover:text-[#203A32] dark:hover:text-[#D8B878] transition-colors">
                  {t('সাপোর্ট ও হেল্প ডেস্ক', 'Support Helpdesk')}
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#203A32] dark:hover:text-[#D8B878] transition-colors">
                  {t('গোপনীয়তা নীতি', 'Privacy Policy')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
          <p>
            © {new Date().getFullYear()} RH Learn. {t('সর্বস্বত্ব সংরক্ষিত।', 'All rights reserved.')}
          </p>
          <p>
            {t('বাংলাদেশের ৬ষ্ঠ–১২শ শ্রেণির শিক্ষার্থীদের জন্য নির্মিত · NCTB কাঠামো অনুসৃত', 'Built for Class 6–12 Students in Bangladesh · NCTB Aligned Structure')}
          </p>
        </div>
      </div>
    </footer>
  );
}
