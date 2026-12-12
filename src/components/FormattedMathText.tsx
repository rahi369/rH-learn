import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface FormattedMathTextProps {
  text: string;
  className?: string;
  enableSpeech?: boolean;
}

function renderInlineSegments(line: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((segment, idx) => {
    if (segment.startsWith('**') && segment.endsWith('**') && segment.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#17211D] dark:text-[#F6F3EC]">
          {segment.slice(2, -2)}
        </strong>
      );
    }
    if (segment.startsWith('`') && segment.endsWith('`') && segment.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-[#203A32]/10 dark:bg-white/10 font-mono text-[0.9em] text-[#203A32] dark:text-[#D8B878]"
        >
          {segment.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{segment}</React.Fragment>;
  });
}

export function FormattedMathText({
  text,
  className = '',
  enableSpeech = false,
}: FormattedMathTextProps) {
  const { lang, t } = useLanguage();
  const [speaking, setSpeaking] = useState(false);
  const canSpeak =
    enableSpeech && typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [text]);

  const toggleSpeak = () => {
    if (!canSpeak) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const cleaned = text.replace(/[#*`>_~]/g, ' ').replace(/\s+/g, ' ').trim();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
    utterance.rate = 0.98;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (!text) return null;

  const rawBlocks = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className={`space-y-2.5 leading-relaxed ${className}`}>
      {canSpeak && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={toggleSpeak}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-medium text-[#203A32] dark:text-[#D8B878] hover:bg-[#203A32]/5 dark:hover:bg-white/10 whitespace-nowrap shrink-0"
          >
            {speaking ? (
              <>
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('পড়া থামান', 'Stop Audio')}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('শুনে পড়ুন', 'Listen Aloud')}</span>
              </>
            )}
          </button>
        </div>
      )}

      {rawBlocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/\n?```$/, '');
          return (
            <pre
              key={bIdx}
              className="p-3.5 rounded-lg bg-[#17211D] text-[#F2EFE9] font-mono text-xs overflow-x-auto border border-[#202824]/15"
            >
              <code>{inner}</code>
            </pre>
          );
        }

        const lines = block.split('\n');
        return (
          <div key={bIdx} className="space-y-1.5">
            {lines.map((rawLine, lIdx) => {
              const trimmed = rawLine.trim();
              if (!trimmed) {
                return <div key={lIdx} className="h-1" />;
              }

              if (trimmed.startsWith('### ')) {
                return (
                  <h4
                    key={lIdx}
                    className="font-display text-sm sm:text-base font-bold text-[#203A32] dark:text-[#D8B878] pt-1"
                  >
                    {renderInlineSegments(trimmed.slice(4))}
                  </h4>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h3
                    key={lIdx}
                    className="font-display text-base sm:text-lg font-bold text-[#203A32] dark:text-[#D8B878] pt-1.5"
                  >
                    {renderInlineSegments(trimmed.slice(3))}
                  </h3>
                );
              }
              if (trimmed.startsWith('# ')) {
                return (
                  <h2
                    key={lIdx}
                    className="font-display text-lg sm:text-xl font-bold text-[#203A32] dark:text-[#D8B878] pt-1.5"
                  >
                    {renderInlineSegments(trimmed.slice(2))}
                  </h2>
                );
              }

              if (/^[-*•]\s+/.test(trimmed)) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-1">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#315B4D] dark:bg-[#D8B878] shrink-0" />
                    <p className="flex-1 text-sm leading-relaxed">
                      {renderInlineSegments(trimmed.replace(/^[-*•]\s+/, ''))}
                    </p>
                  </div>
                );
              }

              const orderedMatch = trimmed.match(/^(\d+[.)]|[১-৯০]+[.)])\s+(.*)$/);
              if (orderedMatch) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-1">
                    <span className="font-mono text-xs font-bold text-[#203A32] dark:text-[#D8B878] mt-0.5 shrink-0">
                      {orderedMatch[1]}
                    </span>
                    <p className="flex-1 text-sm leading-relaxed">
                      {renderInlineSegments(orderedMatch[2])}
                    </p>
                  </div>
                );
              }

              return (
                <p key={lIdx} className="text-sm leading-relaxed">
                  {renderInlineSegments(trimmed)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
