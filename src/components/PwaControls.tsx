import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Download, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useModalOverlayLock } from '../hooks/useModalOverlayLock';
import { useLanguage } from '../context/LanguageContext';

export function OfflineIndicator() {
  const { t } = useLanguage();
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-amber-600 text-white px-4 py-2 text-xs font-medium flex items-center justify-center gap-2 z-50 sticky top-0"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>
        {t(
          'আপনি অফলাইনে আছেন — সংরক্ষিত পাঠ ও অনুশীলন দেখা যাবে, তবে নতুন উত্তর সিঙ্ক হতে ইন্টারনেট লাগবে।',
          'You are offline — cached pages remain viewable, and new progress will sync once reconnected.'
        )}
      </span>
    </div>
  );
}

// Official Android APK (GitHub Release v1.0.3). Update this URL on each release.
export const APK_DOWNLOAD_URL =
  'https://github.com/rahi369/rH-learn/releases/download/v1.0.3/RH-Learn-1.0.3.apk';

export function PWAInstallButton({ compact = false, fullWidth = false }: { compact?: boolean; fullWidth?: boolean }) {
  const { t } = useLanguage();
  const { canPromptInstall, isIos, isAndroid, isInstalled, promptInstall } = usePWAInstall();
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  const isInIframe =
    typeof window !== 'undefined' && (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();

  useModalOverlayLock(showInstallGuide, () => setShowInstallGuide(false), { lockRoot: true });

  // Inside the native Android app (Capacitor WebView) there is nothing to
  // download — hide everywhere. The Capacitor runtime injects window.Capacitor,
  // so no @capacitor/core import is needed on the website bundle.
  const isNativeApp =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor
        ?.isNativePlatform?.()
    );
  if (isNativeApp) return null;
  // iOS cannot install an APK; once the PWA is on the Home Screen, hide it.
  // On Android/desktop the button downloads the real APK, so keep showing it
  // even if the PWA was previously installed.
  if (isIos && isInstalled) return null;

  const handleClick = async () => {
    if (canPromptInstall) {
      const accepted = await promptInstall();
      if (!accepted) {
        setShowInstallGuide(true);
      }
      return;
    }
    setShowInstallGuide(true);
  };

  const modalPortal =
    showInstallGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-modal-title"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onTouchMove={(e) => e.stopPropagation()}
            className="fixed inset-0 z-[120] bg-[#0B1410]/60 backdrop-blur-[3px] flex items-center justify-center p-4 touch-none overscroll-none select-none"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-[#FFFFFF] dark:bg-[#131F1B] border border-[#1B3B31]/15 dark:border-[#D8B878]/25 p-5 space-y-4 shadow-2xl text-left text-[#1B2420] dark:text-[#F2EFE9] touch-auto select-text max-h-[90dvh] overflow-y-auto overscroll-contain"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1B3B31]/10 dark:border-white/10">
                <div className="flex items-center gap-2 min-w-0">
                  <Smartphone className="w-4 h-4 text-[#1B3B31] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
                  <h3 id="pwa-install-modal-title" className="font-display text-base font-bold truncate">
                    {isIos
                      ? t('iPhone / iPad হোম স্ক্রিনে আনুন', 'Add RH Learn to iPhone Home Screen')
                      : t('RH Learn অ্যাপ ডাউনলোড ও হোম স্ক্রিন', 'Download & Add RH Learn to Home Screen')}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowInstallGuide(false)}
                  aria-label={t('বন্ধ করুন', 'Close')}
                  className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg border border-[#1B3B31]/12 dark:border-white/12 hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {canPromptInstall && (
                <button
                  type="button"
                  onClick={() => void promptInstall().then((ok) => ok && setShowInstallGuide(false))}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411] text-xs font-semibold hover:opacity-95 min-h-[42px]"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>{t('এখনই হোম স্ক্রিনে ইনস্টল করুন', 'Install to Home Screen Now')}</span>
                </button>
              )}

              {isInIframe && typeof window !== 'undefined' && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 space-y-2 text-xs">
                  <p className="text-[#1B2420]/85 dark:text-[#F2EFE9]/85 leading-relaxed">
                    {t(
                      'প্রিভিউ ফ্রেমের ভেতর থেকে ব্রাউজার সরাসরি ইনস্টল পপআপ দেখায় না। নতুন ট্যাবে ওপেন করলে ১ ক্লিকেই অ্যাপ ডাউনলোড হয়ে হোম স্ক্রিনে চলে আসবে।',
                      'Embedded previews block native app install prompts. Open in a direct browser tab to trigger 1-tap Home Screen installation.'
                    )}
                  </p>
                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center w-full py-2 rounded-lg bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411] font-semibold"
                  >
                    {t('নতুন ব্রাউজার ট্যাবে খুলুন', 'Open in New Browser Tab')}
                  </a>
                </div>
              )}

              {isIos ? (
                <ol className="list-decimal list-inside space-y-2 text-sm text-[#1B2420]/85 dark:text-[#F2EFE9]/85 leading-relaxed">
                  <li>{t('Safari ব্রাউজারের নিচের Share আইকনে ট্যাপ করুন।', 'Tap the Share icon at the bottom of Safari.')}</li>
                  <li>{t('"Add to Home Screen" অপশনটি বেছে নিন।', 'Scroll down and select "Add to Home Screen".')}</li>
                  <li>{t('উপরে "Add" চেপে সরাসরি মোবাইল অ্যাপ হিসেবে ব্যবহার করুন।', 'Tap "Add" to launch RH Learn like a native app.')}</li>
                </ol>
              ) : isAndroid ? (
                <ol className="list-decimal list-inside space-y-2 text-sm text-[#1B2420]/85 dark:text-[#F2EFE9]/85 leading-relaxed">
                  <li>{t('Android Chrome বা Edge-এর উপরের ডান কোণার মেনু (⋮) আইকনে ট্যাপ করুন।', 'Tap the menu icon (⋮) at the top-right corner of Chrome or Edge.')}</li>
                  <li>{t('"Add to Home screen" অথবা "Install app" নির্বাচন করুন।', 'Tap "Add to Home screen" or "Install app".')}</li>
                  <li>{t('"Install" চাপলেই আপনার ফোনের হোম স্ক্রিনে RH Learn অ্যাপ আইকন চলে আসবে।', 'Tap "Install" and RH Learn will appear right on your Home Screen.')}</li>
                </ol>
              ) : (
                <ol className="list-decimal list-inside space-y-2 text-sm text-[#1B2420]/85 dark:text-[#F2EFE9]/85 leading-relaxed">
                  <li>{t('মোবাইল বা ডেস্কটপ Chrome/Edge-এর উপরের ডানদিকের মেনু (⋮) অথবা অ্যাড্রেস বারের Install (⊕) আইকনে ক্লিক করুন।', 'Click the Install (⊕) icon in the address bar or open browser menu (⋮).')}</li>
                  <li>{t('"Install RH Learn" অথবা "Add to Home screen" বেছে নিন।', 'Select "Install RH Learn" or "Add to Home screen".')}</li>
                  <li>{t('ইনস্টল হলে হোম স্ক্রিন থেকে সরাসরি পূর্ণাঙ্গ অ্যাপ হিসেবে ওপেন করতে পারবেন।', 'Launch RH Learn anytime directly from your Home Screen or Desktop.')}</li>
                </ol>
              )}

              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                className="w-full py-2.5 rounded-lg bg-[#1B3B31]/8 dark:bg-white/10 border border-[#1B3B31]/15 dark:border-white/15 text-xs font-semibold hover:bg-[#1B3B31]/15 dark:hover:bg-white/15 min-h-[40px]"
              >
                {t('বন্ধ করুন', 'Close')}
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  const buttonClassName = compact
    ? 'inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#D4AF63] text-[#0C1411] hover:bg-[#E2C27C] border border-[#1B3B31]/20 text-[11px] sm:text-xs font-bold shadow-sm transition-colors whitespace-nowrap shrink-0'
    : `inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#D4AF63] text-[#0C1411] hover:bg-[#E2C27C] border border-[#1B3B31]/20 text-xs sm:text-sm font-bold shadow-sm transition-colors min-h-[42px] whitespace-nowrap shrink-0 ${
        fullWidth ? 'w-full' : ''
      }`;

  // Android + desktop website: click downloads the official APK directly.
  if (!isIos) {
    return (
      <a
        href={APK_DOWNLOAD_URL}
        download
        title={t('RH Learn Android অ্যাপ (APK) ডাউনলোড করুন', 'Download the RH Learn Android app (APK)')}
        aria-label={t('RH Learn Android অ্যাপ ডাউনলোড করুন', 'Download the RH Learn Android app')}
        className={buttonClassName}
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{compact ? 'Download App' : t('Download App (Android APK)', 'Download App (Android APK)')}</span>
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        title={t('অ্যাপ ডাউনলোড করে হোম স্ক্রিনে আনুন', 'Download app to Home Screen')}
        aria-label={t('অ্যাপ ডাউনলোড করে হোম স্ক্রিনে আনুন', 'Download app to home screen')}
        className={buttonClassName}
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>
          {compact
            ? 'Download App'
            : t('Download App (হোম স্ক্রিনে আনুন)', 'Download App (Add to Home Screen)')}
        </span>
      </button>

      {modalPortal}
    </>
  );
}
