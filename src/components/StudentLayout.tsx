import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  CheckSquare,
  FileText,
  Clock,
  BarChart3,
  Bookmark,
  Bell,
  User,
  Settings,
  Menu,
  X,
  Sun,
  Moon,
  Globe,
  Award,
  BadgeCheck,
  BookMarked,
  CalendarDays,
  Compass,
  Flame,
  GraduationCap,
  HelpCircle,
  Info,
  Landmark,
  Layers,
  LifeBuoy,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Users,
  Video,
  WifiOff,
  Zap,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PwaControls';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useModalOverlayLock } from '../hooks/useModalOverlayLock';
import {
  fetchMyLeaderboardProfile,
  fetchUserNotifications,
} from '../services/firestoreService';
import { academicYearToClassId } from '../services/studyExtrasService';

interface StudentLayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function StudentLayout({ title, subtitle, children }: StudentLayoutProps) {
  const { lang, toggleLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { firebaseUser, profile, adminRole, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const contentShellRef = useRef<HTMLDivElement>(null);
  const bottomNavRef = useRef<HTMLElement>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (!firebaseUser) {
      setUnreadCount(0);
      setStreakDays(0);
      return;
    }
    let active = true;
    Promise.all([
      fetchUserNotifications(firebaseUser.uid).catch(() => []),
      fetchMyLeaderboardProfile(firebaseUser.uid).catch(() => null),
    ]).then(([notifs, lb]) => {
      if (!active) return;
      setUnreadCount(notifs.filter((n) => !n.isRead).length);
      setStreakDays(lb?.streakDays ?? 0);
    });
    return () => {
      active = false;
    };
  }, [firebaseUser, location.pathname]);

  useModalOverlayLock(sidebarOpen, () => setSidebarOpen(false), {
    lockRoot: false,
    closeOnDesktopWidth: 1024,
  });

  useEffect(() => {
    const targets = [contentShellRef.current, bottomNavRef.current];
    for (const el of targets) {
      if (!el) continue;
      if (sidebarOpen) {
        el.setAttribute('inert', '');
        el.setAttribute('aria-hidden', 'true');
        el.style.pointerEvents = 'none';
      } else {
        el.removeAttribute('inert');
        el.removeAttribute('aria-hidden');
        el.style.pointerEvents = '';
      }
    }
    return () => {
      for (const el of targets) {
        if (!el) continue;
        el.removeAttribute('inert');
        el.removeAttribute('aria-hidden');
        el.style.pointerEvents = '';
      }
    };
  }, [sidebarOpen]);

  const showTeacherLink =
    profile?.accountRole === 'teacher' || adminRole === 'teacher' || adminRole === 'super_admin' || adminRole === 'admin';
  const activeClassId = profile ? profile.classId || academicYearToClassId(profile.academicYear) : '';
  const isClass10 = activeClassId === 'class-10';
  const isHsc2nd = activeClassId === 'hsc-2nd';

  const navSections = [
    {
      title: t('শিখুন', 'Learn'),
      items: [
        { path: '/dashboard', label: t('হোম / ড্যাশবোর্ড', 'Home / Dashboard'), icon: LayoutDashboard },
        { path: '/subjects', label: t('বিষয় ও লেসন', 'Subjects & Lessons'), icon: BookOpen },
        { path: '/nctb-books', label: t('NCTB প্রদত্ত বই (ফ্রি PDF)', 'NCTB Free Books (PDF)'), icon: BookMarked },
        ...(isClass10
          ? [{ path: '/english-ssc', label: t('SSC English স্টুডিও', 'SSC English Studio'), icon: Sparkles }]
          : []),
        ...(isHsc2nd
          ? [{ path: '/english-hsc', label: t('HSC English স্টুডিও', 'HSC English Studio'), icon: Sparkles }]
          : []),
        ...(activeClassId === 'hsc-2nd' || activeClassId === 'hsc-1st'
          ? [{ path: '/admission', label: t('ভর্তি প্রস্তুতি (Admission)', 'Admission Prep Hub'), icon: GraduationCap }]
          : []),
        { path: '/study-planner', label: t('স্টাডি প্ল্যানার ও রুটিন', 'Study Planner & Routine'), icon: CalendarDays },
        { path: '/videos', label: t('ভিডিও ও অডিও লেসন', 'Video & Audio Lessons'), icon: Video },
        { path: '/library', label: t('ডিজিটাল লাইব্রেরি ও নোট', 'Library & Mistake Notes'), icon: BookMarked },
        { path: '/flashcards', label: t('ফ্ল্যাশকার্ড ও সূত্র', 'Flashcards & Formulas'), icon: Layers },
        { path: '/toolkit', label: t('টুলকিট, ডিকশনারি ও চিত্র', 'Toolkit, Glossary & Diagrams'), icon: Compass },
      ],
    },
    {
      title: t('অনুশীলন ও পরীক্ষা', 'Practice & Compete'),
      items: [
        { path: '/rapid-practice', label: t('দ্রুত প্র্যাকটিস', 'Rapid Practice'), icon: Zap },
        { path: '/practice', label: t('MCQ অনুশীলন', 'MCQ Practice'), icon: CheckSquare },
        { path: '/cq', label: t('CQ অনুশীলন ও ওয়ার্কস্পেস', 'CQ Exam Workspace'), icon: FileText },
        { path: '/board-questions', label: t('১০ বছরের বোর্ড প্রশ্ন', '10-Year Board Bank'), icon: Landmark },
        { path: '/exams', label: t('মডেল টেস্ট', 'Model Tests'), icon: Clock },
        { path: '/custom-exam', label: t('নিজে পরীক্ষা তৈরি', 'Custom Mock Exam'), icon: SlidersHorizontal },
        { path: '/battle', label: t('ব্যাটল রয়্যাল ও ডুয়েল', 'Battle Royale & Duels'), icon: Swords },
      ],
    },
    {
      title: t('সহায়তা ও লক্ষ্য', 'Community & Goals'),
      items: [
        { path: '/ai-assistant', label: t('AI টিউটর ও সমাধান', 'AI Study Tutor'), icon: Sparkles },
        { path: '/doubts', label: t('সন্দেহ সমাধান', 'Doubt Solver'), icon: HelpCircle },
        { path: '/community', label: t('স্টাডি গ্রুপ ও কমিউনিটি', 'Study Groups & Community'), icon: Users },
        { path: '/tasks', label: t('টাস্ক, রিওয়ার্ড ও সার্টিফিকেট', 'Tasks, Rewards & Certs'), icon: Target },
        { path: '/leaderboard', label: t('১০-স্কোপ লিডারবোর্ড', '10-Scope Leaderboard'), icon: Trophy },
      ],
    },
    {
      title: t('রিপোর্ট ও পোর্টাল', 'Progress & Portals'),
      items: [
        { path: '/results', label: t('ফলাফল', 'Results'), icon: Award },
        { path: '/certificates', label: t('সার্টিফিকেট ও যাচাই', 'Certificates & Verify'), icon: BadgeCheck },
        { path: '/progress', label: t('অগ্রগতি ও প্রেডিকশন', 'Progress & Analytics'), icon: BarChart3 },
        { path: '/bookmarks', label: t('বুকমার্ক ও ভুল প্রশ্ন', 'Bookmarks'), icon: Bookmark },
        { path: '/notifications', label: t('নোটিফিকেশন', 'Notifications'), icon: Bell, badge: unreadCount },
        { path: '/parent', label: t('অভিভাবক পোর্টাল', 'Parent Portal'), icon: ShieldCheck },
        ...(showTeacherLink
          ? [{ path: '/teacher', label: t('শিক্ষক পোর্টাল', 'Teacher Portal'), icon: GraduationCap }]
          : []),
        { path: '/support', label: t('সাপোর্ট ও হেল্প ডেস্ক', 'Support Helpdesk'), icon: LifeBuoy },
        { path: '/profile', label: t('প্রোফাইল ও রেফারেল', 'Profile & Referrals'), icon: User },
        { path: '/settings', label: t('সেটিংস ও লো-ডেটা', 'Settings & Low-Data'), icon: Settings },
      ],
    },
  ];

  // Clean 5-tab core mobile navigation matching Chorcha-style ergonomics
  const mobileBottomTabs = [
    { path: '/dashboard', label: t('হোম', 'Home'), icon: LayoutDashboard },
    { path: '/subjects', label: t('শিখুন', 'Learn'), icon: BookOpen },
    { path: '/practice', label: t('অনুশীলন', 'Practice'), icon: CheckSquare },
    { path: '/exams', label: t('পরীক্ষা', 'Exam'), icon: Clock },
    { path: '/profile', label: t('প্রোফাইল', 'Profile'), icon: User },
  ];

  const isActive = (path: string) =>
    location.pathname === path || (path !== '/dashboard' && location.pathname.startsWith(path + '/'));

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="relative z-10 min-h-screen flex bg-transparent text-[#1B2420] dark:text-[#F2EFE9]">
      {sidebarOpen && (
        <div
          className="no-print fixed inset-0 z-[60] bg-[#0B1410]/60 backdrop-blur-[3px] lg:hidden touch-none overscroll-none select-none"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onTouchMove={(e) => e.stopPropagation()}
          aria-hidden="true"
        />
      )}

      <aside
        role={sidebarOpen ? 'dialog' : undefined}
        aria-modal={sidebarOpen ? 'true' : undefined}
        className={`no-print fixed inset-y-0 left-0 z-[70] w-68 bg-[#FFFFFF]/95 dark:bg-[#131F1B]/95 backdrop-blur-md border-r border-[#1B3B31]/10 dark:border-white/10 flex flex-col transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full pointer-events-none lg:pointer-events-auto'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#1B3B31]/10 dark:border-white/10 shrink-0">
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <BrandLogo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label={t('মেনু বন্ধ করুন', 'Close menu')}
            className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#1B3B31]/15 dark:border-white/15 text-xs font-semibold text-[#1B2420]/85 dark:text-[#F2EFE9]/85 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" />
            <span>{t('বন্ধ', 'Close')}</span>
          </button>
        </div>

        <nav
          aria-label={t('শিক্ষার্থী মেনু', 'Student Navigation')}
          className="flex-1 overflow-y-auto overscroll-contain touch-pan-y px-3 py-4 space-y-5"
        >
          {navSections.map((section) => (
            <div key={section.title} className="space-y-1">
              <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-[#202824]/50 dark:text-[#F2EFE9]/50">
                {section.title}
              </p>
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap ${
                      active
                        ? 'bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411]'
                        : 'text-[#1B2420]/80 dark:text-[#F2EFE9]/80 hover:bg-[#F5F2EB] dark:hover:bg-white/5 hover:text-[#1B2420] dark:hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {'badge' in item && typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-md tabular-nums ${
                          active
                            ? 'bg-white/20 text-white dark:bg-[#0C1411]/20 dark:text-[#0C1411]'
                            : 'bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411]'
                        }`}
                      >
                        {item.badge > 9 ? '9+' : item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-[#1B3B31]/10 dark:border-white/10 space-y-2 shrink-0">
          <PWAInstallButton fullWidth />
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={toggleLang}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium border border-[#1B3B31]/12 dark:border-white/12 hover:bg-[#F5F2EB] dark:hover:bg-white/5 transition-colors min-h-[44px]"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium border border-[#1B3B31]/12 dark:border-white/12 hover:bg-[#F5F2EB] dark:hover:bg-white/5 transition-colors min-h-[44px]"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('ডার্ক', 'Dark')}</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('লাইট', 'Light')}</span>
                </>
              )}
            </button>
          </div>
          <Link
            to="/about"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-lg text-xs font-medium border border-[#1B3B31]/12 dark:border-white/12 text-[#1B2420]/75 dark:text-[#F2EFE9]/75 hover:bg-[#F5F2EB] dark:hover:bg-white/5 transition-colors min-h-[44px]"
          >
            <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t('RH Learn ও নির্মাতা', 'About RH Learn')}</span>
          </Link>
          {firebaseUser ? (
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg text-xs font-semibold border border-[#1B3B31]/15 dark:border-white/15 hover:bg-red-500/10 hover:text-red-700 dark:hover:text-red-300 transition-colors min-h-[44px]"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t('লগআউট', 'Sign Out')}</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="flex items-center justify-center w-full px-3 py-2 rounded-lg text-xs font-semibold bg-[#1B3B31]/10 text-[#1B3B31] dark:bg-white/10 dark:text-[#D8B878] hover:bg-[#1B3B31]/15 dark:hover:bg-white/15 transition-colors min-h-[44px]"
            >
              {t('লগইন / অ্যাকাউন্ট', 'Sign In / Account')}
            </Link>
          )}
        </div>
      </aside>

      <div ref={contentShellRef} className="flex-1 flex flex-col min-w-0">
        <header className="no-print h-16 px-3 sm:px-8 border-b border-[#1B3B31]/10 dark:border-white/10 bg-[#FFFFFF]/88 dark:bg-[#131F1B]/88 backdrop-blur-md flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t('সাইডবার খুলুন', 'Open navigation')}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#1B3B31]/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-sm sm:text-lg font-semibold text-[#202824] dark:text-[#F2EFE9] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {isOffline && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-medium">
                <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t('অফলাইন', 'Offline')}</span>
              </span>
            )}
            {profile && (
              <Link
                to="/profile"
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#DCE8E2]/65 dark:bg-white/10 text-[11px] font-semibold text-[#203A32] dark:text-[#D8B878]"
              >
                <span>{profile.academicYear}</span>
                {profile.groupId !== 'general' && (
                  <span className="opacity-75">· {profile.groupId}</span>
                )}
              </Link>
            )}
            {firebaseUser && (
              <>
                <Link
                  to="/leaderboard"
                  title={t('দৈনিক স্ট্রিক', 'Daily Streak')}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824]/12 dark:border-white/12 text-xs font-mono font-semibold tabular-nums hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <Flame className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                  <span>{streakDays}d</span>
                </Link>
                <Link
                  to="/notifications"
                  aria-label={t('নোটিফিকেশন', 'Notifications')}
                  className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#202824]/12 dark:border-white/12 hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>
              </>
            )}
            <Link
              to="/"
              className="hidden sm:inline text-xs font-medium text-[#203A32] dark:text-[#D8B878] hover:underline whitespace-nowrap shrink-0"
            >
              {t('হোম', 'Home')}
            </Link>
            <PWAInstallButton compact />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 pb-24 md:pb-8 max-w-5xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* 5-Tab Core Mobile Navigation */}
      <nav
        ref={bottomNavRef}
        aria-label={t('দ্রুত নেভিগেশন', 'Quick Bottom Navigation')}
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-[#FFFFFF]/92 dark:bg-[#131F1B]/92 border-t border-[#1B3B31]/10 dark:border-white/10 backdrop-blur-md grid grid-cols-5"
      >
        {mobileBottomTabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.path);
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-[10px] font-medium transition-colors ${
                active
                  ? 'text-[#1B3B31] dark:text-[#D8B878] font-semibold'
                  : 'text-[#1B2420]/65 dark:text-[#F2EFE9]/65'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span className="truncate max-w-[60px]">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
