import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  MailCheck,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useLanguage } from '../context/LanguageContext';
import { isBootstrappedAdminEmail, useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import { ALL_CLASS_OPTIONS } from '../data/schoolCurriculumPack';
import { academicYearToClassId, isJuniorClass } from '../services/studyExtrasService';
import { AcademicYear, EducationBoard, HscGroupId } from '../types';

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
  const nextTarget = rawNext.startsWith('/') ? rawNext : '/dashboard';

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'reset'>(mode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [collegeName, setCollegeName] = useState('');
  const [board, setBoard] = useState<EducationBoard>('Dhaka');
  const [academicYear, setAcademicYear] = useState<AcademicYear>('HSC 1st Year');
  const [sessionYear, setSessionYear] = useState('2025-26');
  const [groupId, setGroupId] = useState<HscGroupId>('science');
  const [referredBy, setReferredBy] = useState(searchParams.get('ref') || '');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setAuthMode(mode);
    setErrorMessage(null);
    setStatusMessage(null);
  }, [mode]);

  const activeClassId = academicYearToClassId(academicYear);
  const juniorSelected = isJuniorClass(activeClassId);

  useEffect(() => {
    if (juniorSelected && groupId !== 'general') {
      setGroupId('general');
    } else if (!juniorSelected && groupId === 'general') {
      setGroupId('science');
    }
  }, [juniorSelected, groupId]);

  const boards: EducationBoard[] = [
    'Dhaka',
    'Rajshahi',
    'Cumilla',
    'Jashore',
    'Chattogram',
    'Barishal',
    'Sylhet',
    'Dinajpur',
    'Mymensingh',
    'Madrasah',
    'Technical',
  ];

  const formatFirebaseAuthError = (err: unknown) => {
    const code = (err as { code?: string })?.code || '';
    const msg = err instanceof Error ? err.message : String(err);
    const full = `${code} ${msg}`;

    if (full.includes('auth/operation-not-allowed')) {
      return t(
        'Email/Password বা Google সাইন-ইন প্রোভাইডারটি সক্রিয় নয়। দয়া করে "Google দিয়ে সাইন ইন করুন" চেষ্টা করুন।',
        'Email/Password or Google sign-in provider is disabled in Firebase Console.'
      );
    }
    if (full.includes('auth/unauthorized-domain')) {
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      return t(
        `এই ডোমেইনটি (${host}) Firebase Authentication-এ অনুমোদিত নয়।`,
        `This domain (${host}) is not authorized in Firebase Authentication.`
      );
    }
    if (full.includes('auth/popup-blocked')) {
      return t(
        'ব্রাউজার থেকে Google সাইন-ইন পপআপ ব্লক করা হয়েছে। অনুগ্রহ করে পপআপ অনুমতি দিন অথবা ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।',
        'Google sign-in popup was blocked. Allow popups or use Email & Password.'
      );
    }
    if (full.includes('auth/popup-closed-by-user') || full.includes('auth/cancelled-popup-request')) {
      return t('Google সাইন-ইন পপআপ বন্ধ করা হয়েছে।', 'Google sign-in popup was closed.');
    }
    if (
      full.includes('auth/invalid-credential') ||
      full.includes('auth/wrong-password') ||
      full.includes('auth/user-not-found')
    ) {
      return t('ইমেইল বা পাসওয়ার্ড সঠিক নয়।', 'Invalid email or password.');
    }
    if (full.includes('auth/email-already-in-use')) {
      return t(
        'এই ইমেইল ঠিকানায় ইতিমধ্যে একটি অ্যাকাউন্ট রয়েছে। অনুগ্রহ করে লগইন করুন।',
        'An account already exists with this email address. Please sign in.'
      );
    }
    if (full.includes('auth/weak-password')) {
      return t(
        'পাসওয়ার্ড দুর্বল; কমপক্ষে ৬ অক্ষরের শক্তিশালী পাসওয়ার্ড দিন।',
        'Password is too weak. Use at least 6 characters.'
      );
    }
    if (full.includes('auth/invalid-email')) {
      return t('সঠিক ইমেইল ঠিকানা লিখুন।', 'Please enter a valid email address.');
    }
    if (full.includes('auth/too-many-requests')) {
      return t(
        'অতিরিক্ত চেষ্টার কারণে সাময়িকভাবে ব্লক করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
        'Too many attempts. Please wait a moment and try again.'
      );
    }
    if (full.includes('auth/network-request-failed')) {
      return t(
        'নেটওয়ার্ক সংযোগে সমস্যা হয়েছে। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।',
        'Network error. Please check your internet connection.'
      );
    }
    if (full.includes('auth/user-disabled')) {
      return t('এই অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে।', 'This user account has been disabled.');
    }
    if (full.toLowerCase().includes('missing or insufficient permissions') || full.includes('permission-denied')) {
      return t(
        'ডাটাবেস অনুমতির কারণে প্রোফাইল সংরক্ষণ সম্পন্ন হয়নি। অনুগ্রহ করে পেজ রিলোড দিয়ে পুনরায় চেষ্টা করুন।',
        'Profile save encountered a permission error. Please reload and try again.'
      );
    }
    return msg;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const trimmedEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setErrorMessage(t('সঠিক ইমেইল ঠিকানা লিখুন।', 'Please enter a valid email address.'));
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
        setErrorMessage(t('আপনার পূর্ণ নাম (কমপক্ষে ২ অক্ষর) লিখুন।', 'Please enter your full name (at least 2 characters).'));
        return;
      }
      if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
        setErrorMessage(
          t(
            'পাসওয়ার্ডের নিরাপত্তার জন্য কমপক্ষে একটি ইংরেজি অক্ষর এবং একটি সংখ্যা ব্যবহার করুন।',
            'For security, password must include at least one letter and one number.'
          )
        );
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage(
          t('পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মেলেনি।', 'Password and Confirm Password do not match.')
        );
        return;
      }
      const cleanDigits = phoneNumber.replace(/[\s\-()]/g, '');
      if (!/^(\+?88)?01[3-9]\d{8}$/.test(cleanDigits) && !/^\+?[0-9]{10,15}$/.test(cleanDigits)) {
        setErrorMessage(
          t(
            'সঠিক মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।',
            'Please enter a valid mobile number (e.g., 017XXXXXXXX).'
          )
        );
        return;
      }
      if (collegeName.trim().length < 2) {
        setErrorMessage(
          t(
            'আপনার স্কুল বা কলেজের নাম লিখুন (বাধ্যতামূলক)।',
            'Please enter your School or College name (required).'
          )
        );
        return;
      }
      if (sessionYear.trim().length < 4) {
        setErrorMessage(
          t('সঠিক শিক্ষাবর্ষ / সেশন লিখুন (যেমন: 2025-26)।', 'Please enter your session year (e.g., 2025-26).')
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      if (authMode === 'login') {
        await loginWithEmail(trimmedEmail, password);
        const signedEmail = auth.currentUser?.email || trimmedEmail;
        if (isBootstrappedAdminEmail(signedEmail)) {
          navigate('/rh-manage');
        } else {
          navigate(nextTarget);
        }
      } else if (authMode === 'register') {
        const res = await registerWithEmail({
          fullName: fullName.trim(),
          email: trimmedEmail,
          password,
          phoneNumber: phoneNumber.trim(),
          collegeName: collegeName.trim(),
          educationBoard: board,
          academicYear,
          sessionYear: sessionYear.trim(),
          groupId: juniorSelected ? 'general' : groupId,
          accountRole: 'student',
          referredBy: referredBy.trim().toUpperCase(),
        });
        setStatusMessage(
          res.verificationSent
            ? t(
                'অ্যাকাউন্ট তৈরি হয়েছে! প্রবেশ করা হচ্ছে... (আপনার ইমেইলে ভেরিফিকেশন লিংক পাঠানো হয়েছে)।',
                'Account created! Redirecting... (Verification link sent to your inbox).'
              )
            : t('শিক্ষার্থী অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!', 'Student account created successfully!')
        );
        if (isBootstrappedAdminEmail(trimmedEmail)) {
          navigate('/rh-manage');
        } else {
          navigate(nextTarget);
        }
      } else {
        await resetPassword(trimmedEmail);
        setStatusMessage(
          t(
            'পাসওয়ার্ড রিসেট লিংক আপনার ইমেইলে পাঠানো হয়েছে।',
            'Password reset link sent to your email address.'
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
    setSubmitting(true);
    try {
      await signInWithGoogle();
      const signedEmail = auth.currentUser?.email;
      if (isBootstrappedAdminEmail(signedEmail)) {
        navigate('/rh-manage');
      } else {
        navigate(nextTarget);
      }
    } catch (err) {
      setErrorMessage(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col bg-transparent text-[#1B2420] dark:text-[#F2EFE9]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-12">
        <div className="w-full max-w-lg rounded-2xl border border-[#1B3B31]/12 dark:border-[#D8B878]/20 bg-[#FFFFFF]/94 dark:bg-[#131F1B]/94 backdrop-blur-sm shadow-xl p-6 sm:p-8 space-y-6">
          {firebaseUser && !isEmailVerified && (
            <div className="rounded-lg border border-[#D8B878]/50 bg-[#D8B878]/10 p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <MailCheck className="w-5 h-5 text-[#203A32] dark:text-[#D8B878] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm space-y-1">
                  <p className="font-semibold">
                    {t('বর্তমান অ্যাকাউন্ট (ভেরিফিকেশন বাকি)', 'Signed In (Email Unverified)')}
                  </p>
                  <p className="text-[#202824]/75 dark:text-[#F2EFE9]/75">
                    {t(
                      `আপনি ${firebaseUser.email} দিয়ে লগইন আছেন। সম্পূর্ণ অ্যাকাউন্ট নিরাপত্তার জন্য ইমেইল ভেরিফিকেশন সম্পন্ন করুন।`,
                      `Signed in as ${firebaseUser.email}. Please verify your email inbox for full security.`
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
                  className="px-3 py-1.5 rounded-md bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                >
                  {t('ভেরিফিকেশন যাচাই করুন', 'Check Verification')}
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
                  className="px-3 py-1.5 rounded-md border border-[#202824]/20 dark:border-white/20 text-xs font-medium"
                >
                  {t('পুনরায় পাঠান', 'Resend Email')}
                </button>
                <Link
                  to={isBootstrappedAdminEmail(firebaseUser.email) ? '/rh-manage' : nextTarget}
                  className="px-3 py-1.5 rounded-md border border-[#202824]/20 dark:border-white/20 text-xs font-medium"
                >
                  {t('ড্যাশবোর্ডে যান', 'Go to Dashboard')}
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium text-red-700 dark:text-red-300"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('লগআউট', 'Sign Out')}</span>
                </button>
              </div>
            </div>
          )}

          {firebaseUser && isEmailVerified && (
            <div className="rounded-lg border border-[#315B4D]/30 bg-[#315B4D]/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm min-w-0">
                <CheckCircle2 className="w-4 h-4 text-[#203A32] dark:text-[#D8B878] shrink-0" />
                <span className="truncate">{firebaseUser.email}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Link
                  to={isBootstrappedAdminEmail(firebaseUser.email) ? '/rh-manage' : nextTarget}
                  className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline whitespace-nowrap"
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

          {authMode !== 'reset' && (
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
              <Link
                to={`/login${searchParams.get('next') ? `?next=${encodeURIComponent(nextTarget)}` : ''}`}
                onClick={() => {
                  setAuthMode('login');
                  setErrorMessage(null);
                }}
                className={`text-center py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                  authMode === 'login'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/70 dark:text-[#F2EFE9]/70 hover:text-[#202824]'
                }`}
              >
                {t('শিক্ষার্থী লগইন', 'Student Sign In')}
              </Link>
              <Link
                to="/register"
                onClick={() => {
                  setAuthMode('register');
                  setErrorMessage(null);
                }}
                className={`text-center py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                  authMode === 'register'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/70 dark:text-[#F2EFE9]/70 hover:text-[#202824]'
                }`}
              >
                {t('নতুন অ্যাকাউন্ট', 'Create Account')}
              </Link>
            </div>
          )}

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold text-[#202824] dark:text-[#F2EFE9]">
              {authMode === 'login'
                ? t('শিক্ষার্থী লগইন', 'Student Sign In')
                : authMode === 'register'
                ? t('নতুন শিক্ষার্থী নিবন্ধন', 'Student Registration')
                : t('পাসওয়ার্ড রিসেট', 'Reset Password')}
            </h1>
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
              {authMode === 'login'
                ? t(
                    'আপনার RH Learn Class 6–12 অ্যাকাউন্টে প্রবেশ করুন।',
                    'Sign in to your RH Learn Class 6–12 study workspace.'
                  )
                : authMode === 'register'
                ? t(
                    'আপনার শ্রেণি, বিভাগ ও বোর্ড অনুযায়ী সম্পূর্ণ পাঠ্যক্রম ও বোর্ড প্রশ্ন পেতে সব বাধ্যতামূলক ঘর পূরণ করুন।',
                    'Complete all required fields to personalize your Class 6–12 curriculum and board bank.'
                  )
                : t('পাসওয়ার্ড রিসেট লিংক পেতে ইমেইল দিন।', 'Enter your email to receive a password reset link.')}
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 rounded-lg border border-red-600/25 bg-red-600/10 text-red-700 dark:text-red-300 text-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="p-3 rounded-lg border border-[#203A32]/25 dark:border-[#D8B878]/30 bg-[#203A32]/5 dark:bg-[#D8B878]/10 text-sm text-[#202824] dark:text-[#F2EFE9]"
            >
              {statusMessage}
            </div>
          )}

          {authMode !== 'reset' && (
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 px-4 rounded-lg bg-[#203A32] text-white hover:bg-[#315B4D] dark:bg-[#D8B878] dark:text-[#101714] dark:hover:bg-[#E4C98E] font-semibold text-sm transition-colors min-h-[44px] disabled:opacity-60"
            >
              {t('Google দিয়ে সাইন ইন করুন', 'Continue with Google')}
            </button>
          )}

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#202824]/10 dark:border-white/10" />
            <span className="mx-3 text-xs text-[#202824]/50 dark:text-[#F2EFE9]/50">
              {t('অথবা ইমেইল ও পাসওয়ার্ড দিয়ে', 'or with email & password')}
            </span>
            <div className="flex-grow border-t border-[#202824]/10 dark:border-white/10" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {authMode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="fullName"
                    className="block text-xs font-medium mb-1.5 text-[#202824]/80 dark:text-[#F2EFE9]/80"
                  >
                    {t('পূর্ণ নাম *', 'Full Name *')}
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t('যেমন: মো. হুমায়ুন হুসেন রাহী', 'e.g., Md Humaun Husen Rahi')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phoneNumber"
                    className="block text-xs font-medium mb-1.5 text-[#202824]/80 dark:text-[#F2EFE9]/80"
                  >
                    {t('মোবাইল নম্বর *', 'Mobile Number *')}
                  </label>
                  <input
                    id="phoneNumber"
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-medium mb-1.5 text-[#202824]/80 dark:text-[#F2EFE9]/80"
                  >
                    {t('ইমেইল ঠিকানা *', 'Email Address *')}
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  />
                </div>
              </div>
            )}

            {authMode !== 'register' && (
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-medium mb-1.5 text-[#202824]/80 dark:text-[#F2EFE9]/80"
                >
                  {t('ইমেইল ঠিকানা', 'Email Address')}
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                />
              </div>
            )}

            {authMode !== 'reset' && (
              <div className={authMode === 'register' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : ''}>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="password"
                      className="text-xs font-medium text-[#202824]/80 dark:text-[#F2EFE9]/80"
                    >
                      {authMode === 'register' ? t('পাসওয়ার্ড *', 'Password *') : t('পাসওয়ার্ড', 'Password')}
                    </label>
                    {authMode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('reset');
                          setErrorMessage(null);
                          setStatusMessage(null);
                        }}
                        className="text-xs text-[#203A32] dark:text-[#D8B878] hover:underline"
                      >
                        {t('পাসওয়ার্ড ভুলে গেছেন?', 'Forgot password?')}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? t('পাসওয়ার্ড লুকান', 'Hide password') : t('পাসওয়ার্ড দেখুন', 'Show password')}
                      className="absolute inset-y-0 right-2.5 flex items-center text-[#202824]/60 dark:text-[#F2EFE9]/60"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {authMode === 'register' && (
                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="block text-xs font-medium mb-1.5 text-[#202824]/80 dark:text-[#F2EFE9]/80"
                    >
                      {t('কনফার্ম পাসওয়ার্ড *', 'Confirm Password *')}
                    </label>
                    <div className="relative">
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? t('কনফার্ম পাসওয়ার্ড লুকান', 'Hide confirm password')
                            : t('কনফার্ম পাসওয়ার্ড দেখুন', 'Show confirm password')
                        }
                        className="absolute inset-y-0 right-2.5 flex items-center text-[#202824]/60 dark:text-[#F2EFE9]/60"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {authMode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="academicYear"
                    className="block text-xs font-medium mb-1.5 text-[#202824]/80 dark:text-[#F2EFE9]/80"
                  >
                    {t('শ্রেণি (Class 6–12) *', 'Class (6–12) *')}
                  </label>
                  <select
                    id="academicYear"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value as AcademicYear)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  >
                    {ALL_CLASS_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.academicYear}>
                        {t(opt.nameBn, opt.nameEn)}
                      </option>
                    ))}
                  </select>
                </div>

                {!juniorSelected ? (
                  <div>
                    <label
                      htmlFor="groupId"
                      className="block text-xs font-medium mb-1.5 text-[#202824]/80 dark:text-[#F2EFE9]/80"
                    >
                      {t('বিভাগ *', 'Academic Group *')}
                    </label>
                    <select
                      id="groupId"
                      value={groupId}
                      onChange={(e) => setGroupId(e.target.value as HscGroupId)}
                      className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    >
                      <option value="science">{t('বিজ্ঞান (Science)', 'Science')}</option>
                      <option value="humanities">{t('মানবিক (Humanities)', 'Humanities')}</option>
                      <option value="business-studies">{t('ব্যবসায় শিক্ষা (Business)', 'Business Studies')}</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium mb-1.5 text-[#202824]/80 dark:text-[#F2EFE9]/80">
                      {t('বিভাগ *', 'Track *')}
                    </label>
                    <div className="px-3 py-2.5 rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#DCE8E2]/40 dark:bg-white/5 text-sm">
                      {t('সাধারণ (৬ষ্ঠ–৮ম)', 'General (Class 6–8)')}
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="board"
                    className="block text-xs font-medium mb-1.5 text-[#202824]/80 dark:text-[#F2EFE9]/80"
                  >
                    {t('শিক্ষা বোর্ড *', 'Education Board *')}
                  </label>
                  <select
                    id="board"
                    value={board}
                    onChange={(e) => setBoard(e.target.value as EducationBoard)}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  >
                    {boards.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sessionYear"
                    className="block text-xs font-medium mb-1.5 text-[#202824]/80 dark:text-[#F2EFE9]/80"
                  >
                    {t('শিক্ষাবর্ষ / সেশন *', 'Session Year *')}
                  </label>
                  <input
                    id="sessionYear"
                    type="text"
                    required
                    value={sessionYear}
                    onChange={(e) => setSessionYear(e.target.value)}
                    placeholder="2025-26"
                    className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="collegeName"
                    className="block text-xs font-medium mb-1.5 text-[#202824]/80 dark:text-[#F2EFE9]/80"
                  >
                    {t('স্কুল / কলেজের নাম *', 'Institution Name *')}
                  </label>
                  <input
                    id="collegeName"
                    type="text"
                    required
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                    placeholder={t('যেমন: বালাগঞ্জ সরকারি কলেজ', 'e.g., Notre Dame College / Govt School')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="referredBy"
                    className="block text-xs font-medium mb-1.5 text-[#202824]/80 dark:text-[#F2EFE9]/80"
                  >
                    {t('রেফারেল কোড (ঐচ্ছিক)', 'Referral Code (Optional)')}
                  </label>
                  <input
                    id="referredBy"
                    type="text"
                    value={referredBy}
                    onChange={(e) => setReferredBy(e.target.value)}
                    placeholder="RH1A2B3C"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm uppercase font-mono"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg border border-[#203A32] dark:border-[#D8B878] text-[#203A32] dark:text-[#D8B878] hover:bg-[#203A32]/5 dark:hover:bg-[#D8B878]/10 font-semibold text-sm transition-colors min-h-[44px] disabled:opacity-60"
            >
              {submitting
                ? t('অপেক্ষা করুন...', 'Please wait...')
                : authMode === 'login'
                ? t('শিক্ষার্থী লগইন করুন', 'Sign In as Student')
                : authMode === 'register'
                ? t('শিক্ষার্থী নিবন্ধন সম্পন্ন করুন', 'Create Student Account')
                : t('রিসেট লিংক পাঠান', 'Send Reset Link')}
            </button>
          </form>

          <div className="pt-3 border-t border-[#202824]/10 dark:border-white/10 text-center text-sm">
            {authMode === 'login' ? (
              <p className="text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {t('নতুন শিক্ষার্থী?', 'New to RH Learn?')}{' '}
                <Link
                  to="/register"
                  onClick={() => setAuthMode('register')}
                  className="font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                >
                  {t('বিনামূল্যে নিবন্ধন করুন', 'Create a free student account')}
                </Link>
              </p>
            ) : authMode === 'register' ? (
              <p className="text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {t('ইতিমধ্যে অ্যাকাউন্ট আছে?', 'Already have an account?')}{' '}
                <Link
                  to="/login"
                  onClick={() => setAuthMode('login')}
                  className="font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                >
                  {t('লগইন করুন', 'Sign in')}
                </Link>
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className="inline-flex items-center gap-1.5 font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{t('লগইনে ফিরে যান', 'Back to sign in')}</span>
              </button>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
