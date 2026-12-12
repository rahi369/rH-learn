import React, { useEffect, useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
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

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  const { canPromptInstall, isIos, isInstalled, promptInstall } = usePWAInstall();
  const [showInstallGuide, setShowInstallGuide] = useState(false);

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
        className={
          compact
            ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#203A32]/20 dark:border-[#D8B878]/30 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:bg-[#203A32]/5 dark:hover:bg-[#D8B878]/10 transition-colors whitespace-nowrap shrink-0'
            : 'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#203A32]/25 dark:border-[#D8B878]/35 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:bg-[#203A32]/5 dark:hover:bg-[#D8B878]/10 transition-colors min-h-[40px] whitespace-nowrap shrink-0'
        }
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>
          {compact
            ? t('অ্যাপ নিন', 'Get App')
            : t('Android / iOS অ্যাপ ইনস্টল করুন', 'Install Mobile & Desktop App')}
        </span>
      </button>

      {showInstallGuide && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/15 dark:border-white/15 p-5 space-y-4 shadow-xl text-left">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold">
                  {isIos
                    ? t('iPhone / iPad-এ অ্যাপ ইনস্টল করুন', 'Install on iPhone / iPad')
                    : t('RH Learn মোবাইল অ্যাপ ইনস্টল করুন', 'Install RH Learn Mobile & Desktop App')}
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

            {isIos ? (
              <ol className="list-decimal list-inside space-y-2 text-sm text-[#202824]/80 dark:text-[#F2EFE9]/80">
                <li>{t('Safari ব্রাউজারের নিচের Share আইকনে ট্যাপ করুন।', 'Tap the Share icon at the bottom of Safari.')}</li>
                <li>{t('"Add to Home Screen" অপশনটি বেছে নিন।', 'Select "Add to Home Screen".')}</li>
                <li>{t('উপরে "Add" চেপে সরাসরি মোবাইল অ্যাপ হিসেবে ব্যবহার করুন।', 'Tap "Add" to launch RH Learn like a native app.')}</li>
              </ol>
            ) : (
              <ol className="list-decimal list-inside space-y-2 text-sm text-[#202824]/80 dark:text-[#F2EFE9]/80">
                <li>{t('Android Chrome বা Edge-এর উপরের ডানদিকের মেনু (⋮) আইকনে ট্যাপ করুন।', 'Open the browser menu (⋮) in Chrome or Edge.')}</li>
                <li>{t('"Install app" অথবা "Add to Home screen" নির্বাচন করুন।', 'Select "Install app" or "Add to Home screen".')}</li>
                <li>{t('হোম স্ক্রিনে RH Learn আইকন যুক্ত হবে এবং অফলাইন ক্যাশেও কাজ করবে।', 'RH Learn will appear on your home screen with full offline caching.')}</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="w-full py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
            >
              {t('বুঝেছি', 'Got It')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
