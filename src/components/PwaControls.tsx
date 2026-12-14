import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../context/LanguageContext';

export function OfflineIndicator() {
  const { t } = useLanguage();
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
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

  useEffect(() => {
    if (!showInstallGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowInstallGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showInstallGuide]);

  if (isInstalled) return null;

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

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        title={t('অ্যাপ ডাউনলোড করে হোম স্ক্রিনে আনুন', 'Download app to Home Screen')}
        aria-label={t('অ্যাপ ডাউনলোড করে হোম স্ক্রিনে আনুন', 'Download app to home screen')}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#D8B878] text-[#101714] hover:bg-[#E4C98E] border border-[#203A32]/20 text-[11px] sm:text-xs font-bold shadow-sm transition-colors whitespace-nowrap shrink-0'
            : `inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#D8B878] text-[#101714] hover:bg-[#E4C98E] border border-[#203A32]/20 text-xs sm:text-sm font-bold shadow-sm transition-colors min-h-[42px] whitespace-nowrap shrink-0 ${
                fullWidth ? 'w-full' : ''
              }`
        }
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>
          {compact
            ? 'Download App'
            : t('Download App (হোম স্ক্রিনে আনুন)', 'Download App (Add to Home Screen)')}
        </span>
      </button>

      {showInstallGuide && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowInstallGuide(false)}
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/15 dark:border-white/15 p-5 space-y-4 shadow-xl text-left text-[#202824] dark:text-[#F2EFE9]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold">
                  {isIos
                    ? t('iPhone / iPad হোম স্ক্রিনে আনুন', 'Add RH Learn to iPhone Home Screen')
                    : t('RH Learn অ্যাপ ডাউনলোড ও হোম স্ক্রিন', 'Download & Add RH Learn to Home Screen')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                aria-label={t('বন্ধ করুন', 'Close')}
                className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {canPromptInstall && (
              <button
                type="button"
                onClick={() => void promptInstall().then((ok) => ok && setShowInstallGuide(false))}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold hover:opacity-95"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>{t('এখনই হোম স্ক্রিনে ইনস্টল করুন', 'Install to Home Screen Now')}</span>
              </button>
            )}

            {isInIframe && typeof window !== 'undefined' && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 space-y-2 text-xs">
                <p className="text-[#202824]/85 dark:text-[#F2EFE9]/85 leading-relaxed">
                  {t(
                    'প্রিভিউ ফ্রেমের ভেতর থেকে ব্রাউজার সরাসরি ইনস্টল পপআপ দেখায় না। নতুন ট্যাবে ওপেন করলে ১ ক্লিকেই অ্যাপ ডাউনলোড হয়ে হোম স্ক্রিনে চলে আসবে।',
                    'Embedded previews block native app install prompts. Open in a direct browser tab to trigger 1-tap Home Screen installation.'
                  )}
                </p>
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center w-full py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] font-semibold"
                >
                  {t('নতুন ব্রাউজার ট্যাবে খুলুন', 'Open in New Browser Tab')}
                </a>
              </div>
            )}

            {isIos ? (
              <ol className="list-decimal list-inside space-y-2 text-sm text-[#202824]/80 dark:text-[#F2EFE9]/80">
                <li>{t('Safari ব্রাউজারের নিচের Share আইকনে ট্যাপ করুন।', 'Tap the Share icon at the bottom of Safari.')}</li>
                <li>{t('"Add to Home Screen" অপশনটি বেছে নিন।', 'Scroll down and select "Add to Home Screen".')}</li>
                <li>{t('উপরে "Add" চেপে সরাসরি মোবাইল অ্যাপ হিসেবে ব্যবহার করুন।', 'Tap "Add" to launch RH Learn like a native app.')}</li>
              </ol>
            ) : isAndroid ? (
              <ol className="list-decimal list-inside space-y-2 text-sm text-[#202824]/80 dark:text-[#F2EFE9]/80">
                <li>{t('Android Chrome বা Edge-এর উপরের ডান কোণার মেনু (⋮) আইকনে ট্যাপ করুন।', 'Tap the menu icon (⋮) at the top-right corner of Chrome or Edge.')}</li>
                <li>{t('"Add to Home screen" অথবা "Install app" নির্বাচন করুন।', 'Tap "Add to Home screen" or "Install app".')}</li>
                <li>{t('"Install" চাপলেই আপনার ফোনের হোম স্ক্রিনে RH Learn অ্যাপ আইকন চলে আসবে।', 'Tap "Install" and RH Learn will appear right on your Home Screen.')}</li>
              </ol>
            ) : (
              <ol className="list-decimal list-inside space-y-2 text-sm text-[#202824]/80 dark:text-[#F2EFE9]/80">
                <li>{t('মোবাইল বা ডেস্কটপ Chrome/Edge-এর উপরের ডানদিকের মেনু (⋮) অথবা অ্যাড্রেস বারের Install (⊕) আইকনে ক্লিক করুন।', 'Click the Install (⊕) icon in the address bar or open browser menu (⋮).')}</li>
                <li>{t('"Install RH Learn" অথবা "Add to Home screen" বেছে নিন।', 'Select "Install RH Learn" or "Add to Home screen".')}</li>
                <li>{t('ইনস্টল হলে হোম স্ক্রিন থেকে সরাসরি পূর্ণাঙ্গ অ্যাপ হিসেবে ওপেন করতে পারবেন।', 'Launch RH Learn anytime directly from your Home Screen or Desktop.')}</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="w-full py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5"
            >
              {t('বন্ধ করুন', 'Close')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
