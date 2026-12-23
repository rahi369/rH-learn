import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Check,
  Copy,
  ExternalLink,
  Printer,
  ShieldAlert,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useLanguage } from '../context/LanguageContext';
import { AUTHORIZED_FOUNDER_NAME, PLATFORM_TAGLINE } from '../data/developerProfile';
import type { CertificateRecord } from '../types';

interface CertificateCardProps {
  certificate: CertificateRecord;
  showActions?: boolean;
  hideVerifyLink?: boolean;
}

export function CertificateCard({
  certificate,
  showActions = true,
  hideVerifyLink = false,
}: CertificateCardProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const verifyPath = `/verify/${encodeURIComponent(certificate.certificateId)}`;
  const fullVerifyUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${verifyPath}`
      : verifyPath;

  const handleCopyVerifyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullVerifyUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handlePrintPdf = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const isRevoked = certificate.status === 'revoked';

  return (
    <div className="space-y-4">
      <article className="print-certificate-sheet relative overflow-hidden rounded-2xl border-4 border-[#1B3B31] bg-[#FAF8F3] text-[#1B2420] p-5 sm:p-10 shadow-xl">
        {/* Inner Ornamental Gold Frame */}
        <div className="border-2 border-[#D4AF63]/80 rounded-xl p-5 sm:p-8 relative">
          {/* Subtle Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-[0.035] font-display text-6xl sm:text-8xl font-extrabold tracking-widest text-[#1B3B31] -rotate-12"
          >
            RH LEARN
          </div>

          <div className="relative z-10 space-y-6">
            {/* Header Strip */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1B3B31]/15">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-[#1B3B31]">
                  <BrandLogo size="md" />
                </div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2E5A4C]">
                  {PLATFORM_TAGLINE}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {isRevoked ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/10 border border-red-600/30 text-red-700 text-xs font-bold uppercase tracking-wider">
                    <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t('বাতিলকৃত সার্টিফিকেট', 'REVOKED')}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1B3B31] text-[#D4AF63] text-xs font-bold uppercase tracking-wider">
                    <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t('যাচাইকৃত সনদ', 'VERIFIED CERTIFICATE')}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Body */}
            <div className="text-center space-y-4 py-2">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#2E5A4C]">
                {t('অফিশিয়াল একাডেমিক কমপ্লিশন সার্টিফিকেট', 'Certificate of Course Completion')}
              </p>

              <p className="text-xs sm:text-sm text-[#1B2420]/70">
                {t('এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,', 'This is proudly presented to')}
              </p>

              <h3 className="font-display text-2xl sm:text-4xl font-bold text-[#1B3B31] tracking-tight break-words">
                {certificate.studentName}
              </h3>

              <div className="w-48 sm:w-72 h-0.5 mx-auto bg-gradient-to-r from-transparent via-[#D4AF63] to-transparent" />

              <p className="text-sm sm:text-base text-[#1B2420]/85 max-w-2xl mx-auto leading-relaxed">
                {t(
                  `তিনি RH Learn প্ল্যাটফর্মের "${certificate.className}" পর্যায়ের নির্ধারিত "${certificate.courseNameBn}" কোর্স ও অনুশীলন মূল্যায়ন ১০০% সফলতার সাথে সম্পন্ন করেছেন।`,
                  `has successfully completed 100% of the required lessons and assessments for "${certificate.courseNameEn}" (${certificate.className}) on RH Learn.`
                )}
              </p>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-lg bg-[#FFFFFF] border border-[#1B3B31]/12 p-3 text-center">
                <p className="text-[10px] uppercase tracking-wider text-[#1B2420]/55 font-semibold">
                  {t('সার্টিফিকেট আইডি', 'Certificate ID')}
                </p>
                <p className="font-mono text-xs font-bold text-[#1B3B31] mt-1 break-all">
                  {certificate.certificateId}
                </p>
              </div>
              <div className="rounded-lg bg-[#FFFFFF] border border-[#1B3B31]/12 p-3 text-center">
                <p className="text-[10px] uppercase tracking-wider text-[#1B2420]/55 font-semibold">
                  {t('শ্রেণি', 'Academic Class')}
                </p>
                <p className="text-xs font-bold text-[#1B2420] mt-1">
                  {certificate.className}
                </p>
              </div>
              <div className="rounded-lg bg-[#FFFFFF] border border-[#1B3B31]/12 p-3 text-center">
                <p className="text-[10px] uppercase tracking-wider text-[#1B2420]/55 font-semibold">
                  {t('সমাপ্তির তারিখ', 'Completion Date')}
                </p>
                <p className="font-mono text-xs font-bold text-[#1B2420] mt-1">
                  {certificate.completionDate}
                </p>
              </div>
              <div className="rounded-lg bg-[#FFFFFF] border border-[#1B3B31]/12 p-3 text-center">
                <p className="text-[10px] uppercase tracking-wider text-[#1B2420]/55 font-semibold">
                  {t('সম্পন্নতার হার', 'Completion')}
                </p>
                <p className="font-mono text-xs font-bold text-[#1B3B31] mt-1">
                  {certificate.completionPercent}%
                </p>
              </div>
            </div>

            {isRevoked && certificate.revokedReason && (
              <div className="rounded-lg border border-red-600/30 bg-red-600/5 px-4 py-2.5 text-xs text-red-800 text-center font-medium">
                {t('বাতিলের কারণ:', 'Revocation Reason:')} {certificate.revokedReason}
              </div>
            )}

            {/* Signature & Verification Footer */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-[#1B3B31]/15 items-end">
              <div className="space-y-1 text-xs text-[#1B2420]/70">
                <p className="font-semibold text-[#1B3B31]">
                  {t('ইস্যুকারী কর্তৃপক্ষ:', 'Issued By:')} {certificate.issuedBy || 'RH Learn'}
                </p>
                <p>
                  {t('প্রতিষ্ঠাতা ও ডেভেলপার:', 'Founder & Developer:')}{' '}
                  <span className="font-medium text-[#1B2420]">
                    {certificate.founderDeveloper || AUTHORIZED_FOUNDER_NAME}
                  </span>
                </p>
                <p className="font-mono text-[11px] text-[#2E5A4C] break-all">
                  {t('যাচাই লিংক:', 'Verify:')} {fullVerifyUrl}
                </p>
              </div>

              <div className="sm:text-right space-y-1">
                <p
                  className="font-serif italic text-xl sm:text-2xl font-semibold text-[#1B3B31] tracking-wide"
                  aria-label="Authorized Signature"
                >
                  {certificate.founderDeveloper || AUTHORIZED_FOUNDER_NAME}
                </p>
                <div className="sm:ml-auto w-56 h-px bg-[#1B3B31]/40" />
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1B2420]/70">
                  {t('অনুমোদিত ডিজিটাল স্বাক্ষর · Founder & Developer', 'Authorized Signature · Founder & Developer')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </article>

      {showActions && (
        <div className="no-print flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411] text-xs font-semibold hover:opacity-95 min-h-[44px]"
          >
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('প্রিন্ট / PDF ডাউনলোড', 'Print / Save PDF')}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyVerifyLink}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#1B3B31]/20 dark:border-white/20 text-xs font-semibold hover:bg-[#F5F2EB] dark:hover:bg-white/5 min-h-[44px]"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>{t('লিংক কপি হয়েছে', 'Link Copied')}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('ভেরিফিকেশন লিংক কপি', 'Copy Verification Link')}</span>
              </>
            )}
          </button>

          {!hideVerifyLink && (
            <Link
              to={verifyPath}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#1B3B31]/20 dark:border-white/20 text-xs font-semibold text-[#1B3B31] dark:text-[#D8B878] hover:bg-[#F5F2EB] dark:hover:bg-white/5 min-h-[44px]"
            >
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('পাবলিক যাচাই পেজ', 'Open Public Verify')}</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
