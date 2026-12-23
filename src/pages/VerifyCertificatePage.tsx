import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BadgeCheck,
  Search,
  ShieldAlert,
  ShieldX,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { CertificateCard } from '../components/CertificateCard';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { fetchCertificateById } from '../services/firestoreService';
import type { CertificateRecord } from '../types';

export function VerifyCertificatePage() {
  const { t } = useLanguage();
  const { firebaseUser } = useAuth();
  const { certId } = useParams<{ certId?: string }>();
  const navigate = useNavigate();

  const [queryId, setQueryId] = useState(certId || '');
  const [loading, setLoading] = useState(false);
  const [searchedId, setSearchedId] = useState(certId || '');
  const [result, setResult] = useState<CertificateRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!certId) {
      setResult(null);
      setSearchedId('');
      return;
    }
    const clean = certId.trim();
    setQueryId(clean);
    setSearchedId(clean);
    let active = true;
    setLoading(true);
    setErrorMsg(null);
    fetchCertificateById(clean)
      .then((cert) => {
        if (!active) return;
        setResult(cert);
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg(
          t(
            'সার্টিফিকেট তথ্য যাচাই করতে সমস্যা হয়েছে। অনুগ্রহ করে পরে আবার চেষ্টা করুন।',
            'Unable to verify this certificate right now. Please try again.'
          )
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [certId, t]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = queryId.trim().toUpperCase();
    if (!clean) return;
    navigate(`/verify/${encodeURIComponent(clean)}`);
  };

  return (
    <div className="relative z-10 min-h-screen flex flex-col bg-transparent text-[#1B2420] dark:text-[#F2EFE9]">
      <div className="no-print">
        <Navbar />
      </div>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <section className="no-print rounded-2xl border border-[#1B3B31]/12 dark:border-white/12 bg-[#FFFFFF]/92 dark:bg-[#131F1B]/92 backdrop-blur-md p-6 sm:p-8 shadow-sm space-y-5">
          <div className="space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2E5A4C] dark:text-[#D8B878]">
              <BadgeCheck className="w-4 h-4" aria-hidden="true" />
              <span>{t('অফিশিয়াল পাবলিক ভেরিফিকেশন', 'Official Public Verification')}</span>
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              {t('RH Learn সার্টিফিকেট যাচাই করুন', 'Verify an RH Learn Certificate')}
            </h1>
            <p className="text-sm text-[#1B2420]/70 dark:text-[#F2EFE9]/70 max-w-xl mx-auto">
              {t(
                'যেকোনো শিক্ষার্থীর সার্টিফিকেটের বৈধতা যাচাই করতে Certificate ID (যেমন: RH-CERT-...) লিখে সার্চ করুন।',
                'Enter the unique Certificate ID (e.g., RH-CERT-...) printed on a certificate to confirm its authenticity.'
              )}
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto">
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder={t('সার্টিফিকেট আইডি লিখুন (RH-CERT-...)', 'Enter Certificate ID (RH-CERT-...)')}
              className="flex-1 px-4 py-3 rounded-xl border border-[#1B3B31]/20 dark:border-white/20 bg-[#F5F2EB]/60 dark:bg-[#0C1411]/80 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B31] dark:focus:ring-[#D8B878] min-h-[46px]"
              aria-label={t('সার্টিফিকেট আইডি', 'Certificate ID')}
            />
            <button
              type="submit"
              disabled={!queryId.trim() || loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411] text-sm font-semibold hover:opacity-95 disabled:opacity-50 min-h-[46px] shrink-0"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>{loading ? t('যাচাই হচ্ছে...', 'Checking...') : t('যাচাই করুন', 'Verify')}</span>
            </button>
          </form>

          <div className="text-center text-xs text-[#1B2420]/60 dark:text-[#F2EFE9]/60">
            {firebaseUser ? (
              <Link to="/certificates" className="text-[#1B3B31] dark:text-[#D8B878] font-semibold hover:underline">
                {t('আপনার নিজের সার্টিফিকেট পোর্টালে যান →', 'Go to My Certificates →')}
              </Link>
            ) : (
              <Link to="/login" className="text-[#1B3B31] dark:text-[#D8B878] font-semibold hover:underline">
                {t('নিজের সার্টিফিকেট অর্জন করতে লগইন করুন →', 'Sign in to earn your own certificates →')}
              </Link>
            )}
          </div>
        </section>

        {errorMsg && (
          <div className="rounded-xl border border-red-600/30 bg-red-600/10 p-4 text-sm text-red-700 dark:text-red-300 text-center">
            {errorMsg}
          </div>
        )}

        {loading && (
          <div className="h-64 rounded-2xl bg-[#FFFFFF]/80 dark:bg-[#131F1B]/80 animate-pulse" />
        )}

        {!loading && searchedId && !errorMsg && !result && (
          <section className="rounded-2xl border border-red-600/25 bg-[#FFFFFF]/95 dark:bg-[#131F1B]/95 p-8 text-center space-y-3">
            <ShieldX className="w-10 h-10 mx-auto text-red-600 dark:text-red-400" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-red-700 dark:text-red-300">
              {t('সার্টিফিকেট পাওয়া যায়নি', 'Certificate Not Found')}
            </h2>
            <p className="text-sm text-[#1B2420]/75 dark:text-[#F2EFE9]/75 max-w-md mx-auto">
              {t(
                `"${searchedId}" আইডির কোনো বৈধ ডিজিটাল সার্টিফিকেট RH Learn রেকর্ডে পাওয়া যায়নি। আইডিটি সঠিক কি না তা পুনরায় যাচাই করুন।`,
                `No RH Learn digital certificate matching ID "${searchedId}" was found in our verified records.`
              )}
            </p>
          </section>
        )}

        {!loading && result && (
          <section className="space-y-4">
            {result.status === 'active' ? (
              <div className="no-print rounded-xl border border-emerald-600/30 bg-emerald-600/10 px-4 py-3 flex items-center gap-3 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                <BadgeCheck className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>
                  {t(
                    `বৈধ ও যাচাইকৃত সার্টিফিকেট — ${result.studentName} (${result.certificateId})`,
                    `Verified & Valid Certificate — ${result.studentName} (${result.certificateId})`
                  )}
                </span>
              </div>
            ) : (
              <div className="no-print rounded-xl border border-red-600/35 bg-red-600/10 px-4 py-3 flex items-center gap-3 text-sm font-semibold text-red-800 dark:text-red-300">
                <ShieldAlert className="w-5 h-5 shrink-0 text-red-600" aria-hidden="true" />
                <span>
                  {t(
                    `এই সার্টিফিকেটটি (${result.certificateId}) প্রশাসনিকভাবে বাতিল করা হয়েছে।`,
                    `This certificate (${result.certificateId}) has been revoked.`
                  )}
                </span>
              </div>
            )}

            <CertificateCard certificate={result} hideVerifyLink />
          </section>
        )}
      </main>

      <div className="no-print">
        <Footer />
      </div>
    </div>
  );
}
