export function formatFirebaseAuthError(
  err: unknown,
  t: (bn: string, en: string) => string
): { message: string; isPopupIssue: boolean } {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const msg = err instanceof Error ? err.message : String(err || '');
  const full = `${code} ${msg}`.toLowerCase();

  if (full.includes('auth/operation-not-allowed')) {
    return {
      isPopupIssue: false,
      message: t(
        'এই সাইন-ইন পদ্ধতিটি বর্তমানে Firebase Console-এ সক্রিয় নেই। ইমেইল ও পাসওয়ার্ড দিয়ে চেষ্টা করুন অথবা অ্যাডমিনের সাথে যোগাযোগ করুন।',
        'This sign-in provider is currently disabled in Firebase Console. Try Email & Password or contact admin.'
      ),
    };
  }
  if (full.includes('auth/unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    return {
      isPopupIssue: false,
      message: t(
        `বর্তমান ডোমেইনটি (${host}) Firebase Authentication-এ Authorized Domains তালিকায় যুক্ত নেই। ইমেইল/পাসওয়ার্ড বা ডোমেইন অনুমোদনের পর পুনরায় চেষ্টা করুন।`,
        `This domain (${host}) is not added to Firebase Authorized Domains yet.`
      ),
    };
  }
  if (
    full.includes('auth/popup-blocked') ||
    full.includes('auth/web-storage-unsupported') ||
    full.includes('auth/operation-not-supported-in-this-environment')
  ) {
    return {
      isPopupIssue: true,
      message: t(
        'এই ব্রাউজার বা ইন-অ্যাপ ব্রাউজারে Google পপআপ কাজ করেনি। ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন অথবা Chrome/Safari ব্রাউজারে খুলুন।',
        'Google popup was blocked in this browser/WebView. Use Email & Password or open in Chrome/Safari.'
      ),
    };
  }
  if (full.includes('auth/popup-closed-by-user') || full.includes('auth/cancelled-popup-request')) {
    return {
      isPopupIssue: false,
      message: t(
        'Google সাইন-ইন উইন্ডো বন্ধ হয়ে গেছে। আবার চেষ্টা করুন অথবা ইমেইল-পাসওয়ার্ড ব্যবহার করুন।',
        'Google sign-in popup was closed before completing.'
      ),
    };
  }
  if (full.includes('auth/account-exists-with-different-credential')) {
    return {
      isPopupIssue: false,
      message: t(
        'এই ইমেইলে ইতিমধ্যে অন্য সাইন-ইন পদ্ধতিতে অ্যাকাউন্ট রয়েছে। অনুগ্রহ করে সেই পদ্ধতি ব্যবহার করুন।',
        'An account already exists with this email using another sign-in method.'
      ),
    };
  }
  if (
    full.includes('auth/invalid-credential') ||
    full.includes('auth/wrong-password') ||
    full.includes('auth/user-not-found')
  ) {
    return {
      isPopupIssue: false,
      message: t(
        'ইমেইল ঠিকানা অথবা পাসওয়ার্ড সঠিক নয়। পুনরায় যাচাই করে চেষ্টা করুন।',
        'Incorrect email address or password.'
      ),
    };
  }
  if (full.includes('auth/email-already-in-use')) {
    return {
      isPopupIssue: false,
      message: t(
        'এই ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা আছে। অনুগ্রহ করে লগইন করুন।',
        'An account already exists with this email. Please sign in instead.'
      ),
    };
  }
  if (full.includes('auth/weak-password')) {
    return {
      isPopupIssue: false,
      message: t(
        'পাসওয়ার্ড দুর্বল। নিরাপত্তার জন্য কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন (অক্ষর ও সংখ্যা মিশিয়ে)।',
        'Password is too weak. Use at least 6 characters.'
      ),
    };
  }
  if (full.includes('auth/invalid-email')) {
    return {
      isPopupIssue: false,
      message: t('অনুগ্রহ করে সঠিক একটি ইমেইল ঠিকানা লিখুন।', 'Please enter a valid email address.'),
    };
  }
  if (full.includes('auth/too-many-requests')) {
    return {
      isPopupIssue: false,
      message: t(
        'অতিরিক্ত ভুল চেষ্টার কারণে সাময়িকভাবে ব্লক করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
        'Too many attempts. Please try again in a few minutes.'
      ),
    };
  }
  if (full.includes('auth/network-request-failed')) {
    return {
      isPopupIssue: false,
      message: t(
        'ইন্টারনেট সংযোগে সমস্যা হয়েছে। নেটওয়ার্ক পরীক্ষা করে পুনরায় চেষ্টা করুন।',
        'Network error. Check your internet connection and retry.'
      ),
    };
  }
  if (full.includes('auth/user-disabled')) {
    return {
      isPopupIssue: false,
      message: t(
        'এই অ্যাকাউন্টটি সাময়িকভাবে নিষ্ক্রিয় করা হয়েছে। সহায়তার জন্য যোগাযোগ করুন।',
        'This account has been disabled.'
      ),
    };
  }
  return {
    isPopupIssue: false,
    message:
      msg ||
      t(
        'প্রমাণীকরণে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
        'Authentication failed. Please try again.'
      ),
  };
}
