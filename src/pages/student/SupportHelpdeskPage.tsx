import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LifeBuoy, MessageSquareText, Send } from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { createSupportTicket, fetchSupportTickets } from '../../services/firestoreService';
import { SupportTicket } from '../../types';

export function SupportHelpdeskPage() {
  const { t } = useLanguage();
  const { firebaseUser, profile } = useAuth();

  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [category, setCategory] = useState<'technical' | 'content' | 'account' | 'other'>('technical');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadTickets = async () => {
    if (!firebaseUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const list = await fetchSupportTickets({
        userId: firebaseUser.uid,
        isSupportStaff: false,
      });
      setTickets(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTickets();
  }, [firebaseUser?.uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !subject.trim() || !message.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      await createSupportTicket({
        userId: firebaseUser.uid,
        userName: profile?.fullName || firebaseUser.email || 'Student',
        userEmail: firebaseUser.email || '',
        category,
        subject: subject.trim(),
        message: message.trim(),
      });
      setSubject('');
      setMessage('');
      setFeedback(t('আপনার সহায়তা টিকেট জমা হয়েছে!', 'Your support ticket has been submitted!'));
      await loadTickets();
    } catch (err) {
      console.error(err);
      setFeedback(t('টিকেট পাঠাতে সমস্যা হয়েছে।', 'Could not submit support ticket.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StudentLayout
      title={t('সহায়তা কেন্দ্র (Support Helpdesk)', 'Support Helpdesk')}
      subtitle={t(
        'অ্যাকাউন্ট, কনটেন্ট বা কারিগরি সমস্যার জন্য সরাসরি সাপোর্ট টিকেট পাঠান',
        'Submit support tickets for technical, content, or account assistance'
      )}
    >
      {!firebaseUser ? (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3 max-w-lg mx-auto">
          <LifeBuoy className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" />
          <p className="text-sm">{t('সাপোর্ট টিকেট পাঠাতে সাইন ইন করুন।', 'Sign in to submit and track support tickets.')}</p>
          <Link to="/login" className="inline-flex px-4 py-2 rounded-lg bg-[#203A32] text-white text-xs font-semibold">
            {t('সাইন ইন', 'Sign In')}
          </Link>
        </div>
      ) : (
        <div className="max-w-3xl space-y-6">
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4"
          >
            <h2 className="font-display text-base font-bold flex items-center gap-2">
              <LifeBuoy className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" />
              <span>{t('নতুন সহায়তা টিকেট', 'Submit a New Ticket')}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">{t('বিভাগ', 'Category')}</label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as 'technical' | 'content' | 'account' | 'other')
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                >
                  <option value="technical">{t('কারিগরি সমস্যা', 'Technical Issue')}</option>
                  <option value="content">{t('প্রশ্ন / কনটেন্ট সংশোধন', 'Question / Content Fix')}</option>
                  <option value="account">{t('অ্যাকাউন্ট / প্রোফাইল', 'Account / Profile')}</option>
                  <option value="other">{t('অন্যান্য', 'Other')}</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">{t('বিষয়', 'Subject')}</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t('সমস্যার সংক্ষিপ্ত শিরোনাম লিখুন...', 'Short summary of the issue...')}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">{t('বিস্তারিত বিবরণ', 'Details')}</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('বিস্তারিত লিখুন যাতে আমাদের দল দ্রুত সাহায্য করতে পারে...', 'Describe what happened so our team can assist quickly...')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              />
            </div>

            {feedback && <p className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">{feedback}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{submitting ? t('পাঠানো হচ্ছে...', 'Submitting...') : t('টিকেট পাঠান', 'Submit Ticket')}</span>
            </button>
          </form>

          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
            <h2 className="font-display text-base font-bold flex items-center gap-2">
              <MessageSquareText className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" />
              <span>{t(`আমার টিকেটসমূহ (${tickets.length})`, `My Tickets (${tickets.length})`)}</span>
            </h2>
            {loading ? (
              <div className="h-28 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] animate-pulse" />
            ) : tickets.length === 0 ? (
              <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {t('এখনো কোনো টিকেট পাঠানো হয়নি।', 'No support tickets submitted yet.')}
              </p>
            ) : (
              <div className="space-y-3">
                {tickets.map((tk) => (
                  <div
                    key={tk.id}
                    className="p-4 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/60 dark:bg-[#101714]/60 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono uppercase text-[#315B4D] dark:text-[#D8B878]">
                        {tk.category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-semibold ${
                          tk.status === 'resolved'
                            ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                            : tk.status === 'in_progress'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-black/10 dark:bg-white/10'
                        }`}
                      >
                        {tk.status}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold">{tk.subject}</h3>
                    <p className="text-xs leading-relaxed text-[#202824]/80 dark:text-[#F2EFE9]/80">
                      {tk.message}
                    </p>
                    {tk.staffReply && (
                      <div className="p-3 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D] border border-[#203A32]/20 dark:border-[#D8B878]/30 text-xs space-y-1">
                        <p className="font-semibold text-[#203A32] dark:text-[#D8B878]">
                          {t('সাপোর্ট টিমের উত্তর:', 'Support Reply:')}
                        </p>
                        <p className="whitespace-pre-line">{tk.staffReply}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </StudentLayout>
  );
}
