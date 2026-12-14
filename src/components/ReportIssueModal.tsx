import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Flag, X, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useModalOverlayLock } from '../hooks/useModalOverlayLock';
import { submitContentReport } from '../services/firestoreService';
import type { ContentReport } from '../types';

interface ReportIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: ContentReport['targetType'];
  targetId: string;
  targetTitle?: string;
}

const REASON_PRESETS: Array<{ value: string; bn: string; en: string }> = [
  { value: 'Wrong answer / marking key', bn: 'ভুল উত্তর বা মার্কিং নির্দেশনা', en: 'Wrong answer / marking key' },
  { value: 'Typo or formatting issue', bn: 'বানান বা ফরম্যাটিং ভুল', en: 'Typo or formatting issue' },
  { value: 'Out of NCTB syllabus', bn: 'এনসিটিবি সিলেবাস বহির্ভূত', en: 'Out of NCTB syllabus' },
  { value: 'Inappropriate or spam content', bn: 'অনুপযুক্ত বা স্প্যাম কন্টেন্ট', en: 'Inappropriate or spam content' },
  { value: 'Other issue', bn: 'অন্যান্য সমস্যা', en: 'Other issue' },
];

export const ReportIssueModal: React.FC<ReportIssueModalProps> = ({
  isOpen,
  onClose,
  targetType,
  targetId,
  targetTitle,
}) => {
  const { firebaseUser } = useAuth();
  const { t } = useLanguage();
  const [selectedReason, setSelectedReason] = useState(REASON_PRESETS[0].value);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleClose = () => {
    setSubmitted(false);
    setDetails('');
    setError('');
    onClose();
  };

  useModalOverlayLock(isOpen, handleClose, { lockRoot: true });

  if (!isOpen || typeof document === 'undefined') return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      setError(t('রিপোর্ট পাঠাতে অনুগ্রহ করে সাইন ইন করুন।', 'Please sign in to submit a report.'));
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const combinedDetails = targetTitle
        ? `[${targetTitle.slice(0, 80)}] ${details.trim()}`.trim()
        : details.trim();
      await submitContentReport({
        targetType,
        targetId,
        reason: selectedReason,
        details: combinedDetails,
        reporterUid: firebaseUser.uid,
      });
      setSubmitted(true);
    } catch (err) {
      console.error('Failed to submit report:', err);
      setError(t('রিপোর্ট পাঠানো যায়নি। আবার চেষ্টা করুন।', 'Could not submit report. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onTouchMove={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#0B1410]/60 backdrop-blur-[3px] p-4 touch-none overscroll-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#131F1B] border border-gray-200 dark:border-white/10 shadow-2xl overflow-hidden touch-auto max-h-[90dvh] overflow-y-auto overscroll-contain"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Flag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                {t('সমস্যা রিপোর্ট করুন', 'Report an Issue')}
              </h3>
              {targetTitle && (
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                  {targetTitle}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10"
            aria-label={t('বন্ধ করুন', 'Close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                {t('রিপোর্ট পাঠানো হয়েছে', 'Report Submitted')}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {t(
                  'ধন্যবাদ! আমাদের রিভিউ টিম এটি যাচাই করে প্রয়োজনীয় সংশোধন করবে।',
                  'Thank you! Our review team will inspect and fix this shortly.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="w-full min-h-[44px] rounded-2xl bg-[#203A32] dark:bg-[#D8B878] text-white dark:text-[#101714] font-semibold text-sm"
            >
              {t('ঠিক আছে', 'Done')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 px-3 py-2.5 text-xs text-red-700 dark:text-red-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                {t('সমস্যার ধরন', 'Issue Type')}
              </label>
              <div className="space-y-1.5">
                {REASON_PRESETS.map((preset) => (
                  <label
                    key={preset.value}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-sm cursor-pointer transition-colors ${
                      selectedReason === preset.value
                        ? 'border-[#203A32] dark:border-[#D8B878] bg-[#203A32]/5 dark:bg-[#D8B878]/10 text-gray-900 dark:text-white font-medium'
                        : 'border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5'
                    }`}
                  >
                    <input
                      type="radio"
                      name="report-reason"
                      value={preset.value}
                      checked={selectedReason === preset.value}
                      onChange={() => setSelectedReason(preset.value)}
                      className="accent-[#203A32]"
                    />
                    <span>{t(preset.bn, preset.en)}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                {t('বিস্তারিত (ঐচ্ছিক)', 'Additional Details (Optional)')}
              </label>
              <textarea
                rows={3}
                maxLength={500}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={t('সঠিক উত্তর বা কী পরিবর্তন প্রয়োজন লিখুন...', 'Describe what looks incorrect...')}
                className="w-full rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#203A32]/30"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 min-h-[44px] rounded-2xl border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 font-semibold text-sm hover:bg-gray-50 dark:hover:bg-white/5"
              >
                {t('বাতিল', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 min-h-[44px] rounded-2xl bg-[#203A32] dark:bg-[#D8B878] text-white dark:text-[#101714] font-semibold text-sm hover:opacity-95 disabled:opacity-60"
              >
                {submitting ? t('পাঠানো হচ্ছে...', 'Submitting...') : t('রিপোর্ট পাঠান', 'Submit Report')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
};
