import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  MailCheck,
  ShieldCheck,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useLanguage } from '../context/LanguageContext';
import { isBootstrappedAdminEmail, useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import { classIdToAcademicYear, isJuniorClass } from '../services/studyExtrasService';
import { AcademicClassId, HscGroupId } from '../types';

const SIGNUP_CLASSES: { id: AcademicClassId; bn: string; en: string }[] = [
  { id: 'class-6', bn: '৬ষ্ঠ', en: '6' },
  { id: 'class-7', bn: '৭ম', en: '7' },
  { id: 'class-8', bn: '৮ম', en: '8' },
  { id: 'class-9', bn: '৯ম', en: '9' },
  { id: 'class-10', bn: '১০ম', en: '10' },
  { id: 'hsc-1st', bn: 'ইন্টার ১ম', en: 'HSC 1st' },
  { id: 'hsc-2nd', bn: 'ইন্টার ২য়', en: 'HSC 2nd' },
];

const SIGNUP_GROUPS: { id: Exclude<HscGroupId, 'general'>; bn: string; en: string }[] = [
  { id: 'science', bn: 'বিজ্ঞান', en: 'Science' },
  { id: 'humanities', bn: 'মানবিক', en: 'Humanities' },
  { id: 'business-studies', bn: 'ব্যবসায়', en: 'Business' },
];

interface AuthPageProps {
  mode: 'login' | 'register';
}

export function AuthPage({ mode }: AuthPageProps) {
  const { t } = useLanguage();
  const {
    firebaseUser,
    isEmailVerified,
    signInWithGoogle,
    registerWithEmail,
    loginWithEmail,
    resetPassword,
    resendVerificationEmail,
    refreshUserStatus,
    logout,
  } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawNext = searchParams.get('next') || '/dashboard';
  const nextTarget =
    rawNext.startsWith('/') && rawNext !== '/login' && rawNext !== '/register'
      ? rawNext
      : '/dashboard';

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'reset'>(mode);
  const [fullName, setFullName] = useState('');
  const [selectedClassId, setSelectedClassId] = useState<AcademicClassId | ''>('');
  const [selectedGroupId, setSelectedGroupId] = useState<Exclude<HscGroupId, 'general'> | ''>('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);
  const [referredBy] = useState(searchParams.get('ref') || '');
  const [submitting, setSubmitting] = useState(false);
  const [googleNotice, setGoogleNotice] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setAuthMode(mode);
    setErrorMessage(null);
    setStatusMessage(null);
    setGoogleNotice(false);
  }, [mode]);

  const formatFirebaseAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    const msg = err instanceof Error ? err.message : String(err);
    const full = `${code} ${msg}`;

    if (full.includes('auth/operation-not-allowed')) {
      return t(
        'এই সাইন-ইন পদ্ধতিটি Firebase Console-এ এখনো সক্রিয় করা হয়নি। অনুগ্রহ করে ইমেইল ও পাসওয়ার্ড দিয়ে চেষ্টা করুন অথবা অ্যাডমিনের সঙ্গে যোগাযোগ করুন।',
        'This sign-in provider is currently disabled in Firebase Console. Try Email & Password or contact admin.'
      );
    }
    if (full.includes('auth/unauthorized-domain')) {
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      return t(
        `বর্তমান ডোমেইনটি (${host}) Firebase Authentication-এ Authorized Domains তালিকায় যুক্ত নেই। ইমেইল/পাসওয়ার্ড বা ডোমেইন অনুমোদনের পর পুনরায় চেষ্টা করুন।`,
        `This domain (${host}) is not added to Firebase Authorized Domains yet.`
      );
    }
    if (
      full.includes('auth/popup-blocked') ||
      full.includes('auth/web-storage-unsupported') ||
      full.includes('auth/operation-not-supported-in-this-environment')
    ) {
      setGoogleNotice(true);
      return t(
        'এই ব্রাউজার বা ইন-অ্যাপ ব্রাউজারে Google পপআপ কাজ করেনি। নিচের ইমেইল ও পাসওয়ার্ড দিয়ে লগইন বা সাইন আপ করুন, অথবা Chrome/Safari ব্রাউজারে খুলুন।',
        'Google popup was blocked in this browser/WebView. Use Email & Password below or open in Chrome/Safari.'
      );
    }
    if (full.includes('auth/popup-closed-by-user') || full.includes('auth/cancelled-popup-request')) {
      return t(
        'Google সাইন-ইন উইন্ডো বন্ধ হয়ে গেছে। আবার চেষ্টা করুন অথবা নিচে ইমেইল-পাসওয়ার্ড ব্যবহার করুন।',
        'Google sign-in popup was closed before completing.'
      );
    }
    if (full.includes('auth/account-exists-with-different-credential')) {
      return t(
        'এই ইমেইলে ইতিমধ্যে অন্য সাইন-ইন পদ্ধতিতে অ্যাকাউন্ট রয়েছে। অনুগ্রহ করে সেই পদ্ধতি ব্যবহার করুন।',
        'An account already exists with this email using another sign-in method.'
      );
    }
    if (
      full.includes('auth/invalid-credential') ||
      full.includes('auth/wrong-password') ||
      full.includes('auth/user-not-found')
    ) {
      return t(
        'ইমেইল ঠিকানা অথবা পাসওয়ার্ড সঠিক নয়। পুনরায় যাচাই করে চেষ্টা করুন।',
        'Incorrect email address or password.'
      );
    }
    if (full.includes('auth/email-already-in-use')) {
      return t(
        'এই ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা আছে। অনুগ্রহ করে লগইন করুন।',
        'An account already exists with this email. Please sign in instead.'
      );
    }
    if (full.includes('auth/weak-password')) {
      return t(
        'পাসওয়ার্ড দুর্বল। নিরাপত্তার জন্য কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন (অক্ষর ও সংখ্যা মিশিয়ে)।',
        'Password is too weak. Use at least 6 characters.'
      );
    }
    if (full.includes('auth/invalid-email')) {
      return t('অনুগ্রহ করে সঠিক একটি ইমেইল ঠিকানা লিখুন।', 'Please enter a valid email address.');
    }
    if (full.includes('auth/too-many-requests')) {
      return t(
        'অতিরিক্ত ভুল চেষ্টার কারণে সাময়িকভাবে ব্লক করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
        'Too many attempts. Please try again in a few minutes.'
      );
    }
    if (full.includes('auth/network-request-failed')) {
      return t(
        'ইন্টারনেট সংযোগে সমস্যা হয়েছে। নেটওয়ার্ক পরীক্ষা করে পুনরায় চেষ্টা করুন।',
        'Network error. Check your internet connection and retry.'
      );
    }
    if (full.includes('auth/user-disabled')) {
      return t('এই শিক্ষার্থী অ্যাকাউন্টটি সাময়িকভাবে নিষ্ক্রিয় করা হয়েছে।', 'This user account has been disabled.');
    }
    if (
      full.toLowerCase().includes('missing or insufficient permissions') ||
      full.includes('permission-denied')
    ) {
      return t(
        'প্রোফাইল সংরক্ষণে সাময়িক সমস্যা হয়েছে। দয়া করে আবার চেষ্টা করুন।',
        'Could not complete profile sync due to permissions. Please try again.'
      );
    }
    return t(
      'সাইন-ইন সম্পন্ন করা যায়নি। তথ্য যাচাই করে পুনরায় চেষ্টা করুন।',
      msg || 'Authentication failed. Please try again.'
    );
  };

  const navigateAfterAuth = (signedEmail?: string | null) => {
    if (isBootstrappedAdminEmail(signedEmail)) {
      navigate('/rh-manage', { replace: true });
    } else {
      navigate(nextTarget, { replace: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setGoogleNotice(false);

    const trimmedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setErrorMessage(t('অনুগ্রহ করে সঠিক ইমেইল ঠিকানা লিখুন।', 'Please enter a valid email address.'));
      return;
    }

    if (authMode !== 'reset') {
      if (!password || password.length < 6) {
        setErrorMessage(
          t('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।', 'Password must be at least 6 characters.')
        );
        return;
      }
    }

    if (authMode === 'register') {
      if (fullName.trim().length < 2) {
        setErrorMessage(
          t('আপনার পূর্ণ নাম (কমপক্ষে ২ অক্ষর) লিখুন।', 'Please enter your full name (at least 2 characters).')
        );
        return;
      }
      if (!selectedClassId) {
        setErrorMessage(t('আগে শ্রেণি নির্বাচন করুন।', 'Select your class.'));
        return;
      }
      if (!isJuniorClass(selectedClassId) && !selectedGroupId) {
        setErrorMessage(t('আগে বিভাগ নির্বাচন করুন।', 'Select your group.'));
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage(
          t('পাসওয়ার্ড মেলেনি।', 'Passwords do not match.')
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      if (authMode === 'login') {
        await loginWithEmail(trimmedEmail, password, rememberSession);
        navigateAfterAuth(auth.currentUser?.email || trimmedEmail);
      } else if (authMode === 'register' && selectedClassId) {
        const finalGroup: HscGroupId = isJuniorClass(selectedClassId)
          ? 'general'
          : (selectedGroupId || 'science');
        const res = await registerWithEmail({
          fullName: fullName.trim(),
          email: trimmedEmail,
          password,
          academicYear: classIdToAcademicYear(selectedClassId),
          groupId: finalGroup,
          educationBoard: 'Dhaka',
          accountRole: 'student',
          referredBy: referredBy.trim().toUpperCase(),
        });
        setStatusMessage(
          res.verificationSent
            ? t('অ্যাকাউন্ট তৈরি হয়েছে! প্রবেশ করা হচ্ছে...', 'Account created! Redirecting...')
            : t('অ্যাকাউন্ট তৈরি হয়েছে!', 'Account created! Redirecting...')
        );
        navigateAfterAuth(trimmedEmail);
      } else {
        await resetPassword(trimmedEmail);
        setStatusMessage(
          t(
            'পাসওয়ার্ড রিসেট লিংক আপনার ইমেইলে পাঠানো হয়েছে। ইনবক্স ও স্প্যাম ফোল্ডার চেক করুন।',
            'Password reset link sent. Please check your inbox and spam folder.'
          )
        );
      }
    } catch (err) {
      setErrorMessage(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setGoogleNotice(false);
    setSubmitting(true);
    try {
      await signInWithGoogle(rememberSession);
      navigateAfterAuth(auth.currentUser?.email);
    } catch (err) {
      setErrorMessage(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col bg-transparent text-[#1B2420] dark:text-[#F2EFE9]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#1B3B31]/14 dark:border-[#D8B878]/20 bg-[#FFFFFF]/95 dark:bg-[#131F1B]/95 backdrop-blur-sm shadow-xl p-6 sm:p-8 space-y-6">
          {/* Mandatory Gate Indicator */}
          {searchParams.get('next') && !firebaseUser && (
            <div className="rounded-xl border border-[#1B3B31]/15 dark:border-[#D8B878]/25 bg-[#F5F2EB] dark:bg-[#0C1411] p-3.5 flex items-start gap-2.5 text-xs">
              <Lock className="w-4 h-4 text-[#1B3B31] dark:text-[#D8B878] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-[#1B2420]/80 dark:text-[#F2EFE9]/80 leading-relaxed">
                {t(
                  'RH Learn-এর সব পাঠ্যবই, MCQ/CQ অনুশীলন, মক টেস্ট, AI টিউটর ও সার্টিফিকেট ব্যবহার করতে লগইন বা ফ্রি অ্যাকাউন্ট তৈরি করুন।',
                  'Please sign in or create a free account to access books, practice sets, mock exams, AI Tutor, and certificates.'
                )}
              </p>
            </div>
          )}

          {/* Signed-in Session Quick Bar */}
          {firebaseUser && !isEmailVerified && (
            <div className="rounded-xl border border-[#D8B878]/50 bg-[#D8B878]/10 p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <MailCheck className="w-5 h-5 text-[#1B3B31] dark:text-[#D8B878] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm space-y-1">
                  <p className="font-semibold">
                    {t('বর্তমান অ্যাকাউন্ট (ভেরিফিকেশন বাকি)', 'Signed In (Email Unverified)')}
                  </p>
                  <p className="text-[#1B2420]/75 dark:text-[#F2EFE9]/75">
                    {t(
                      `আপনি ${firebaseUser.email} দিয়ে লগইন আছেন। সম্পূর্ণ নিরাপত্তার জন্য ইমেইল ভেরিফিকেশন সম্পন্ন করুন।`,
                      `Signed in as ${firebaseUser.email}. Verify your email for full account security.`
                    )}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await refreshUserStatus();
                    setStatusMessage(t('অ্যাকাউন্টের অবস্থা রিফ্রেশ করা হয়েছে।', 'Account status refreshed.'));
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411] text-xs font-semibold min-h-[36px]"
                >
                  {t('ভেরিফিকেশন যাচাই', 'Check Verification')}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await resendVerificationEmail();
                      setStatusMessage(t('নতুন ভেরিফিকেশন ইমেইল পাঠানো হয়েছে।', 'Verification email resent.'));
                    } catch (err) {
                      setErrorMessage(formatFirebaseAuthError(err));
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#1B3B31]/20 dark:border-white/20 text-xs font-medium min-h-[36px]"
                >
                  {t('পুনরায় পাঠান', 'Resend Email')}
                </button>
                <Link
                  to={isBootstrappedAdminEmail(firebaseUser.email) ? '/rh-manage' : nextTarget}
                  className="inline-flex items-center px-3 py-1.5 rounded-lg border border-[#1B3B31]/20 dark:border-white/20 text-xs font-semibold min-h-[36px]"
                >
                  {t('ড্যাশবোর্ডে যান', 'Go to Dashboard')}
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-700 dark:text-red-300 min-h-[36px]"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('লগআউট', 'Sign Out')}</span>
                </button>
              </div>
            </div>
          )}

          {firebaseUser && isEmailVerified && (
            <div className="rounded-xl border border-[#2E5A4C]/30 bg-[#2E5A4C]/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm min-w-0">
                <CheckCircle2 className="w-4 h-4 text-[#1B3B31] dark:text-[#D8B878] shrink-0" />
                <span className="truncate font-medium">{firebaseUser.email}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Link
                  to={isBootstrappedAdminEmail(firebaseUser.email) ? '/rh-manage' : nextTarget}
                  className="text-xs font-semibold text-[#1B3B31] dark:text-[#D8B878] hover:underline whitespace-nowrap"
                >
                  {t('ড্যাশবোর্ডে প্রবেশ করুন', 'Continue to Dashboard')}
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-300 hover:underline"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('লগআউট', 'Sign Out')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Switch Tabs: Login | Register */}
          {authMode !== 'reset' && (
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F5F2EB] dark:bg-[#0C1411] border border-[#1B3B31]/10 dark:border-white/10">
              <Link
                to={`/login${searchParams.get('next') ? `?next=${encodeURIComponent(nextTarget)}` : ''}`}
                onClick={() => {
                  setAuthMode('login');
                  setErrorMessage(null);
                  setStatusMessage(null);
                }}
                className={`text-center py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors min-h-[40px] flex items-center justify-center ${
                  authMode === 'login'
                    ? 'bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411]'
                    : 'text-[#1B2420]/70 dark:text-[#F2EFE9]/70 hover:text-[#1B2420]'
                }`}
              >
                {t('লগইন', 'Sign In')}
              </Link>
              <Link
                to={`/register${searchParams.get('next') ? `?next=${encodeURIComponent(nextTarget)}` : ''}`}
                onClick={() => {
                  setAuthMode('register');
                  setErrorMessage(null);
                  setStatusMessage(null);
                }}
                className={`text-center py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors min-h-[40px] flex items-center justify-center ${
                  authMode === 'register'
                    ? 'bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411]'
                    : 'text-[#1B2420]/70 dark:text-[#F2EFE9]/70 hover:text-[#1B2420]'
                }`}
              >
                {t('সাইন আপ', 'Sign Up')}
              </Link>
            </div>
          )}

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold text-[#1B2420] dark:text-[#F2EFE9]">
              {authMode === 'login'
                ? t('শিক্ষার্থী লগইন', 'Student Sign In')
                : authMode === 'register'
                ? t('নতুন শিক্ষার্থী অ্যাকাউন্ট', 'Create Student Account')
                : t('পাসওয়ার্ড রিসেট', 'Reset Password')}
            </h1>
            <p className="text-sm text-[#1B2420]/70 dark:text-[#F2EFE9]/70">
              {authMode === 'login'
                ? t('অ্যাকাউন্টে প্রবেশ করুন।', 'Sign in to continue.')
                : authMode === 'register'
                ? t('ফ্রি অ্যাকাউন্ট খুলুন। Google দিলে পরের ধাপে শ্রেণি বেছে নেবেন।', 'Create a free account. Pick your class right after.')
                : t('রিসেট লিংক পেতে ইমেইল দিন।', 'Enter your email for a reset link.')}
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl border border-red-600/25 bg-red-600/10 text-red-700 dark:text-red-300 text-xs sm:text-sm leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {googleNotice && (
            <div className="rounded-xl border border-[#D8B878]/40 bg-[#D8B878]/10 p-3 text-xs text-[#1B2420]/85 dark:text-[#F2EFE9]/85 leading-relaxed">
              {t(
                'টিপস: Messenger/Facebook ইন-অ্যাপ ব্রাউজারে Google পপআপ প্রায়ই ব্লক থাকে। দ্রুত প্রবেশ করতে নিচের ইমেইল ও পাসওয়ার্ড ফর্ম ব্যবহার করুন।',
                'Tip: In-app browsers often block Google popups. Use Email & Password below for instant access.'
              )}
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="flex items-start gap-2 p-3.5 rounded-xl border border-[#1B3B31]/25 dark:border-[#D8B878]/30 bg-[#1B3B31]/5 dark:bg-[#D8B878]/10 text-xs sm:text-sm text-[#1B2420] dark:text-[#F2EFE9]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#1B3B31] dark:text-[#D8B878]" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Google Sign-in / Sign-up Button */}
          {authMode !== 'reset' && (
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleSignIn}
              className="w-full py-3 px-4 rounded-xl bg-[#1B3B31] text-white hover:bg-[#2E5A4C] dark:bg-[#D8B878] dark:text-[#0C1411] dark:hover:bg-[#E4C98E] font-semibold text-sm transition-colors min-h-[46px] flex items-center justify-center gap-2.5 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                  />
                </svg>
              )}
              <span>
                {authMode === 'register'
                  ? t('Google দিয়ে সাইন আপ করুন', 'Sign up with Google')
                  : t('Google দিয়ে লগইন করুন', 'Continue with Google')}
              </span>
            </button>
          )}

          {authMode !== 'reset' && (
            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-[#1B3B31]/12 dark:border-white/12" />
              <span className="mx-3 text-xs text-[#1B2420]/55 dark:text-[#F2EFE9]/55 whitespace-nowrap">
                {t('অথবা ইমেইল ও পাসওয়ার্ড দিয়ে', 'or with email & password')}
              </span>
              <div className="flex-grow border-t border-[#1B3B31]/12 dark:border-white/12" />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {authMode === 'register' && (
              <>
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-xs font-medium mb-1.5 text-[#1B2420]/80 dark:text-[#F2EFE9]/80"
                  >
                    {t('পূর্ণ নাম *', 'Full Name *')}
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t('আপনার নাম', 'Your name')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#1B3B31]/15 dark:border-white/15 bg-[#F5F2EB] dark:bg-[#0C1411] text-sm min-h-[44px]"
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#1B2420]/80 dark:text-[#F2EFE9]/80">
                    {t('শ্রেণি *', 'Class *')}
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                    {SIGNUP_CLASSES.map((c) => {
                      const active = selectedClassId === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setSelectedClassId(c.id);
                            if (isJuniorClass(c.id)) setSelectedGroupId('');
                          }}
                          className={`py-2 px-2 rounded-lg text-[11px] font-semibold border transition-colors min-h-[36px] ${
                            active
                              ? 'bg-[#1B3B31] text-white border-[#1B3B31] dark:bg-[#D8B878] dark:text-[#0C1411] dark:border-[#D8B878]'
                              : 'bg-[#F5F2EB] dark:bg-[#0C1411] border-[#1B3B31]/15 dark:border-white/15'
                          }`}
                        >
                          {t(c.bn, c.en)}
                        </button>
                      );
                    })}
                  </div>
                  {selectedClassId && !isJuniorClass(selectedClassId) && (
                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                      {SIGNUP_GROUPS.map((g) => {
                        const active = selectedGroupId === g.id;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setSelectedGroupId(g.id)}
                            className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-colors min-h-[34px] ${
                              active
                                ? 'bg-[#1B3B31] text-white border-[#1B3B31] dark:bg-[#D8B878] dark:text-[#0C1411] dark:border-[#D8B878]'
                                : 'bg-[#F5F2EB] dark:bg-[#0C1411] border-[#1B3B31]/15 dark:border-white/15'
                            }`}
                          >
                            {t(g.bn, g.en)}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <p className="text-[11px] text-[#1B2420]/55 dark:text-[#F2EFE9]/55 inline-flex items-center gap-1">
                    <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{t('পরে বদলাতে অ্যাডমিনের অনুমোদন লাগবে।', 'Locked after signup; admin approves changes.')}</span>
                  </p>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium mb-1.5 text-[#1B2420]/80 dark:text-[#F2EFE9]/80"
              >
                {t('ইমেইল ঠিকানা *', 'Email Address *')}
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1B3B31]/15 dark:border-white/15 bg-[#F5F2EB] dark:bg-[#0C1411] text-sm min-h-[44px]"
              />
            </div>

            {authMode !== 'reset' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="text-xs font-medium text-[#1B2420]/80 dark:text-[#F2EFE9]/80"
                  >
                    {t('পাসওয়ার্ড *', 'Password *')}
                  </label>
                  {authMode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('reset');
                        setErrorMessage(null);
                        setStatusMessage(null);
                      }}
                      className="text-xs font-medium text-[#1B3B31] dark:text-[#D8B878] hover:underline"
                    >
                      {t('পাসওয়ার্ড ভুলে গেছেন?', 'Forgot password?')}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 pr-11 rounded-xl border border-[#1B3B31]/15 dark:border-white/15 bg-[#F5F2EB] dark:bg-[#0C1411] text-sm min-h-[44px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? t('পাসওয়ার্ড লুকান', 'Hide password')
                        : t('পাসওয়ার্ড দেখুন', 'Show password')
                    }
                    className="absolute inset-y-0 right-1 px-2.5 flex items-center text-[#1B2420]/60 dark:text-[#F2EFE9]/60 min-w-[40px] justify-center"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {authMode === 'register' && (
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-xs font-medium mb-1.5 text-[#1B2420]/80 dark:text-[#F2EFE9]/80"
                >
                  {t('পাসওয়ার্ড নিশ্চিত করুন *', 'Confirm Password *')}
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 pr-11 rounded-xl border border-[#1B3B31]/15 dark:border-white/15 bg-[#F5F2EB] dark:bg-[#0C1411] text-sm min-h-[44px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? t('কনফার্ম পাসওয়ার্ড লুকান', 'Hide confirm password')
                        : t('কনফার্ম পাসওয়ার্ড দেখুন', 'Show confirm password')
                    }
                    className="absolute inset-y-0 right-1 px-2.5 flex items-center text-[#1B2420]/60 dark:text-[#F2EFE9]/60 min-w-[40px] justify-center"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {authMode === 'login' && (
              <label className="flex items-center gap-2.5 text-xs text-[#1B2420]/80 dark:text-[#F2EFE9]/80 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberSession}
                  onChange={(e) => setRememberSession(e.target.checked)}
                  className="w-4 h-4 rounded border-[#1B3B31]/30 accent-[#1B3B31] dark:accent-[#D8B878]"
                />
                <span>{t('লগইন সেশন মনে রাখুন (Remember session)', 'Keep me signed in on this device')}</span>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl border border-[#1B3B31] dark:border-[#D8B878] text-[#1B3B31] dark:text-[#D8B878] hover:bg-[#1B3B31]/5 dark:hover:bg-[#D8B878]/10 font-semibold text-sm transition-colors min-h-[46px] flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>
                {submitting
                  ? t('প্রক্রিয়া চলছে...', 'Please wait...')
                  : authMode === 'login'
                  ? t('ইমেইল দিয়ে লগইন করুন', 'Sign In with Email')
                  : authMode === 'register'
                  ? t('ফ্রি অ্যাকাউন্ট তৈরি করুন', 'Create Free Account')
                  : t('রিসেট লিংক পাঠান', 'Send Reset Link')}
              </span>
            </button>
          </form>

          <div className="pt-3 border-t border-[#1B3B31]/10 dark:border-white/10 space-y-2.5 text-center text-xs sm:text-sm">
            {authMode === 'login' ? (
              <p className="text-[#1B2420]/70 dark:text-[#F2EFE9]/70">
                {t('নতুন শিক্ষার্থী?', 'New to RH Learn?')}{' '}
                <Link
                  to="/register"
                  onClick={() => setAuthMode('register')}
                  className="font-semibold text-[#1B3B31] dark:text-[#D8B878] hover:underline"
                >
                  {t('বিনামূল্যে সাইন আপ করুন', 'Create a free account')}
                </Link>
              </p>
            ) : authMode === 'register' ? (
              <p className="text-[#1B2420]/70 dark:text-[#F2EFE9]/70">
                {t('ইতিমধ্যে অ্যাকাউন্ট আছে?', 'Already have an account?')}{' '}
                <Link
                  to="/login"
                  onClick={() => setAuthMode('login')}
                  className="font-semibold text-[#1B3B31] dark:text-[#D8B878] hover:underline"
                >
                  {t('লগইন করুন', 'Sign in')}
                </Link>
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className="inline-flex items-center gap-1.5 font-semibold text-[#1B3B31] dark:text-[#D8B878] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{t('লগইনে ফিরে যান', 'Back to sign in')}</span>
              </button>
            )}

            <p className="inline-flex items-center justify-center gap-1.5 text-[11px] text-[#1B2420]/55 dark:text-[#F2EFE9]/55">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t('সব শিক্ষা ফিচার শুধুমাত্র লগইনকৃত শিক্ষার্থীদের জন্য সংরক্ষিত', 'All study workspaces are protected by student authentication')}</span>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
