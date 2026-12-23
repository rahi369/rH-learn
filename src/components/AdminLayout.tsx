import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Layers,
  BookOpen,
  ListOrdered,
  Tag,
  HelpCircle,
  FileText,
  ClipboardCheck,
  Landmark,
  Languages,
  Megaphone,
  BarChart3,
  ShieldCheck,
  History,
  Settings,
  BookOpenCheck,
  BookMarked,
  Flag,
  LifeBuoy,
  LogOut,
  Menu,
  X,
  Award,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PwaControls';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useModalOverlayLock } from '../hooks/useModalOverlayLock';
import { AdminRoleType } from '../types';

interface AdminLayoutProps {
  title: string;
  children: React.ReactNode;
}

export function canAccessAdminSection(role: AdminRoleType | null, sectionKey: string): boolean {
  if (!role) return false;
  if (role === 'super_admin' || role === 'admin') return true;
  const map: Record<string, Set<string>> = {
    content_manager: new Set(['', 'classes', 'groups', 'subjects', 'books', 'chapters', 'topics', 'english-ssc', 'questions', 'cq', 'board-questions', 'ecosystem', 'notices']),
    question_manager: new Set(['', 'questions', 'cq', 'board-questions', 'english-ssc', 'exams']),
    teacher: new Set(['', 'questions', 'cq', 'english-ssc', 'exams', 'ecosystem', 'moderation']),
    moderator: new Set(['', 'moderation', 'students', 'notices']),
    support_manager: new Set(['', 'support', 'students', 'certificates', 'notices']),
    analyst: new Set(['', 'reports', 'audit-logs', 'students', 'certificates']),
    exam_manager: new Set(['', 'exams', 'english-ssc', 'questions', 'reports']),
    viewer: new Set(['', 'reports']),
  };
  return Boolean(map[role]?.has(sectionKey));
}

export function AdminLayout({ title, children }: AdminLayoutProps) {
  const { t } = useLanguage();
  const { adminRole, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const contentShellRef = useRef<HTMLDivElement>(null);

  useModalOverlayLock(sidebarOpen, () => setSidebarOpen(false), {
    lockRoot: false,
    closeOnDesktopWidth: 1024,
  });

  useEffect(() => {
    const el = contentShellRef.current;
    if (!el) return;
    if (sidebarOpen) {
      el.setAttribute('inert', '');
      el.setAttribute('aria-hidden', 'true');
      el.style.pointerEvents = 'none';
    } else {
      el.removeAttribute('inert');
      el.removeAttribute('aria-hidden');
      el.style.pointerEvents = '';
    }
    return () => {
      el.removeAttribute('inert');
      el.removeAttribute('aria-hidden');
      el.style.pointerEvents = '';
    };
  }, [sidebarOpen]);

  const isAdminSubdomain =
    typeof window !== 'undefined' && window.location.hostname.startsWith('admin.');

  const basePrefix = isAdminSubdomain
    ? ''
    : location.pathname.startsWith('/rh-manage')
    ? '/rh-manage'
    : '/admin';

  const buildPath = (key: string) => {
    if (!key) return basePrefix || '/';
    return `${basePrefix}/${key}`;
  };

  const adminNav = [
    { key: '', label: t('অ্যাডমিন ওভারভিউ', 'Overview'), icon: LayoutDashboard },
    { key: 'students', label: t('শিক্ষার্থী ব্যবস্থাপনা', 'Students'), icon: Users },
    { key: 'classes', label: t('শ্রেণি ব্যবস্থাপনা', 'Classes'), icon: GraduationCap },
    { key: 'groups', label: t('বিভাগ ব্যবস্থাপনা', 'Groups'), icon: Layers },
    { key: 'subjects', label: t('বিষয় ব্যবস্থাপনা', 'Subjects'), icon: BookOpen },
    { key: 'books', label: t('বই ব্যবস্থাপনা', 'Books'), icon: BookOpenCheck },
    { key: 'chapters', label: t('অধ্যায় ব্যবস্থাপনা', 'Chapters'), icon: ListOrdered },
    { key: 'topics', label: t('ইউনিট ও টপিক', 'Units & Topics'), icon: Tag },
    { key: 'english-ssc', label: t('SSC English কাঠামো', 'SSC English Setup'), icon: Languages },
    { key: 'questions', label: t('MCQ প্রশ্নব্যাংক', 'MCQ Bank'), icon: HelpCircle },
    { key: 'cq', label: t('CQ সৃজনশীল', 'CQ Bank'), icon: FileText },
    { key: 'exams', label: t('পরীক্ষা ব্যবস্থাপনা', 'Exams'), icon: ClipboardCheck },
    { key: 'board-questions', label: t('বোর্ড প্রশ্ন', 'Board Questions'), icon: Landmark },
    { key: 'ecosystem', label: t('লেসন, ভিডিও ও লাইব্রেরি', 'Lessons & Library'), icon: BookMarked },
    { key: 'moderation', label: t('মডারেশন ও রিপোর্ট', 'Moderation & Reports'), icon: Flag },
    { key: 'support', label: t('সাপোর্ট ও নিরাপত্তা', 'Support & Security'), icon: LifeBuoy },
    { key: 'certificates', label: t('সার্টিফিকেট ব্যবস্থাপনা', 'Certificates'), icon: Award },
    { key: 'notices', label: t('নোটিশ বোর্ড', 'Notices'), icon: Megaphone },
    { key: 'reports', label: t('রিপোর্ট ও বিশ্লেষণ', 'Analytics'), icon: BarChart3 },
    { key: 'roles', label: t('অ্যাডমিন রোল', 'Admin Roles'), icon: ShieldCheck },
    { key: 'audit-logs', label: t('অডিট লগ', 'Audit Logs'), icon: History },
    { key: 'settings', label: t('অ্যাডমিন সেটিংস', 'Settings'), icon: Settings },
  ].filter((item) => !adminRole || canAccessAdminSection(adminRole, item.key));

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="relative z-10 min-h-screen flex bg-transparent text-[#1B2420] dark:text-[#F2EFE9]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-[60] bg-[#0B1410]/60 backdrop-blur-[3px] lg:hidden touch-none overscroll-none select-none"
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
        className={`fixed inset-y-0 left-0 z-[70] w-64 bg-[#FFFFFF]/95 dark:bg-[#131F1B]/95 backdrop-blur-md border-r border-[#1B3B31]/10 dark:border-white/10 flex flex-col transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full pointer-events-none lg:pointer-events-auto'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#1B3B31]/10 dark:border-white/10 shrink-0">
          <Link to={buildPath('')} onClick={() => setSidebarOpen(false)}>
            <BrandLogo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label={t('মেনু বন্ধ করুন', 'Close menu')}
            className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#1B3B31]/15 dark:border-white/15 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" />
            <span>{t('বন্ধ', 'Close')}</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto overscroll-contain touch-pan-y px-3 py-4 space-y-1">
          {adminNav.map((item) => {
            const Icon = item.icon;
            const targetPath = buildPath(item.key);
            const active = isActive(targetPath);
            return (
              <Link
                key={item.key || 'overview'}
                to={targetPath}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors min-h-[40px] whitespace-nowrap ${
                  active
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/75 dark:text-[#F2EFE9]/75 hover:bg-[#F7F5F0] dark:hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#202824]/10 dark:border-white/10 space-y-2">
          {adminRole && (
            <button
              type="button"
              onClick={() => void logout()}
              className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg text-xs font-medium border border-[#202824]/15 dark:border-white/15 hover:bg-[#F7F5F0] dark:hover:bg-white/5 transition-colors min-h-[38px]"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('লগআউট', 'Sign Out')}</span>
            </button>
          )}
          {!isAdminSubdomain && (
            <Link
              to="/dashboard"
              className="flex items-center justify-center w-full px-3 py-2 rounded-lg text-xs font-medium border border-[#202824]/15 dark:border-white/15 hover:bg-[#F7F5F0] dark:hover:bg-white/5 transition-colors min-h-[38px]"
            >
              {t('শিক্ষার্থী পোর্টালে ফিরুন', 'Return to Student Portal')}
            </Link>
          )}
        </div>
      </aside>

      <div ref={contentShellRef} className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-8 border-b border-[#1B3B31]/10 dark:border-white/10 bg-[#FFFFFF]/88 dark:bg-[#131F1B]/88 backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t('অ্যাডমিন মেনু খুলুন', 'Open admin menu')}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#202824]/15 dark:border-white/15"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
                {t('RH Learn কনসোল', 'RH Learn Operations Console')}
                {adminRole ? ` · ${adminRole}` : ''}
              </p>
              <h1 className="font-display text-base sm:text-lg font-semibold truncate">
                {title}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {!isAdminSubdomain && (
              <Link
                to="/"
                className="text-xs font-medium text-[#203A32] dark:text-[#D8B878] hover:underline whitespace-nowrap shrink-0"
              >
                {t('পাবলিক সাইট', 'Public Site')}
              </Link>
            )}
            <PWAInstallButton compact />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
