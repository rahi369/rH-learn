import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Sparkles, X, Loader2, ArrowRight, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useModalOverlayLock } from '../hooks/useModalOverlayLock';
import { streamAiSse } from '../services/aiClient';
import { FormattedMathText } from './FormattedMathText';

export interface AskAiContextPayload {
  questionText: string;
  options?: string[];
  correctAnswer?: string;
  selectedAnswer?: string;
  subject?: string;
  classLevel?: string;
  contextType?: 'mcq' | 'cq' | 'board' | 'lesson';
}

interface AskAiModalProps {
  payload: AskAiContextPayload | null;
  onClose: () => void;
}

export function AskAiModal({ payload, onClose }: AskAiModalProps) {
  const { lang, t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (!payload) return;
    let active = true;
    async function fetchExplanation() {
      setLoading(true);
      setExplanation('');
      setError(null);
      try {
        await streamAiSse(
          '/api/ai/explain-stream',
          {
            ...payload,
            language: lang,
          },
          {
            onChunk: (_chunk, accumulated) => {
              if (active) setExplanation(accumulated);
            },
            onDone: (fullText) => {
              if (active) setExplanation(fullText);
            },
          }
        );
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : t('সার্ভারের সাথে সংযোগ করা যায়নি।', 'Could not reach AI service.')
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchExplanation();
    return () => {
      active = false;
    };
  }, [payload, lang, t, retryToken]);

  useModalOverlayLock(Boolean(payload), onClose, { lockRoot: true });

  if (!payload || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ask-ai-modal-title"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onTouchMove={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-[#0B1410]/60 backdrop-blur-[3px] touch-none overscroll-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border border-[#1B3B31]/15 dark:border-[#D8B878]/20 bg-[#FFFFFF] dark:bg-[#131F1B] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] touch-auto"
      >
        <div className="px-5 py-4 border-b border-[#202824]/10 dark:border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-[#203A32] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
            <h2 id="ask-ai-modal-title" className="font-display text-sm sm:text-base font-semibold truncate">
              {t('RH Learn AI টিউটর ব্যাখ্যা', 'RH Learn AI Tutor Explanation')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('বন্ধ করুন', 'Close')}
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-sm">
          <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 space-y-1">
            {payload.subject && (
              <p className="text-xs font-medium text-[#315B4D] dark:text-[#D8B878]">{payload.subject}</p>
            )}
            <p className="font-medium leading-relaxed line-clamp-4">{payload.questionText}</p>
          </div>

          {loading && !explanation ? (
            <div className="py-8 flex flex-col items-center justify-center gap-2 text-[#202824]/70 dark:text-[#F2EFE9]/70">
              <Loader2 className="w-6 h-6 animate-spin text-[#203A32] dark:text-[#D8B878]" />
              <p className="text-xs">{t('ধাপে ধাপে সমাধান তৈরি হচ্ছে...', 'Streaming step-by-step explanation...')}</p>
            </div>
          ) : error && !explanation ? (
            <div className="p-4 rounded-lg border border-red-600/25 bg-red-600/10 text-red-700 dark:text-red-300 text-xs space-y-3">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => setRetryToken((c) => c + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-red-700 text-white font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('আবার চেষ্টা করুন', 'Retry')}</span>
              </button>
            </div>
          ) : (
            <div className="text-[#202824] dark:text-[#F2EFE9] space-y-2">
              <FormattedMathText text={explanation} enableSpeech />
              {loading && (
                <p className="text-xs text-[#315B4D] dark:text-[#D8B878] inline-flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  <span>{t('লেখা চলছে...', 'Streaming...')}</span>
                </p>
              )}
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-[#202824]/10 dark:border-white/10 flex items-center justify-between gap-3 bg-[#F7F5F0]/60 dark:bg-[#101714]/60">
          <Link
            to="/ai-assistant"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
          >
            <span>{t('পূর্ণাঙ্গ AI চ্যাটে প্রশ্ন করুন', 'Open Full AI Tutor Chat')}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[36px]"
          >
            {t('বুঝেছি', 'Got It')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
