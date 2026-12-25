import React from 'react';
import { ArrowLeft, BookOpen, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Subject } from '../types';

function shortPaperLabel(paper: Subject['paper'] | undefined, t: (bn: string, en: string) => string): string | null {
  if (!paper) return null;
  if (paper === '1st Paper') return t('১ম পত্র', '1st Paper');
  if (paper === '2nd Paper') return t('২য় পত্র', '2nd Paper');
  return t('একক পত্র', 'Single');
}

export function SubjectPickerGrid({
  subjects,
  onSelect,
  title,
  countMap,
  countUnitBn = 'টি',
  countUnitEn = '',
  paperFilter,
  onPaperFilterChange,
  showPaperToggle = false,
}: {
  subjects: Subject[];
  onSelect: (subjectId: string) => void;
  title?: string;
  countMap?: Map<string, number>;
  countUnitBn?: string;
  countUnitEn?: string;
  paperFilter?: 'all' | '1st Paper' | '2nd Paper';
  onPaperFilterChange?: (next: 'all' | '1st Paper' | '2nd Paper') => void;
  showPaperToggle?: boolean;
}) {
  const { t, lang } = useLanguage();

  return (
    <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-sm sm:text-base font-bold text-[#1B2420] dark:text-[#F2EFE9]">
          {title || t('বিষয় বেছে নিন', 'Pick a Subject')}
        </h2>

        {showPaperToggle && onPaperFilterChange && paperFilter && (
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
            {(
              [
                { id: 'all', bn: 'সব', en: 'All' },
                { id: '1st Paper', bn: '১ম পত্র', en: '1st' },
                { id: '2nd Paper', bn: '২য় পত্র', en: '2nd' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onPaperFilterChange(opt.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  paperFilter === opt.id
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                }`}
              >
                {t(opt.bn, opt.en)}
              </button>
            ))}
          </div>
        )}
      </div>

      {subjects.length === 0 ? (
        <p className="text-sm text-[#202824]/65 dark:text-[#F2EFE9]/65 py-6 text-center">
          {t('কোনো বিষয় পাওয়া যায়নি।', 'No subjects found.')}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {subjects.map((subj) => {
            const pLabel = shortPaperLabel(subj.paper, t);
            const cnt = countMap?.get(subj.id);
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => onSelect(subj.id)}
                className="group flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#202824]/12 dark:border-white/12 bg-[#F7F5F0]/75 dark:bg-[#101714]/75 hover:border-[#203A32] dark:hover:border-[#D8B878] hover:bg-[#FFFFFF] dark:hover:bg-[#17211D] text-left transition-all min-h-[60px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#203A32]/10 dark:bg-[#D8B878]/15 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1B2420] dark:text-[#F2EFE9] truncate">
                      {lang === 'bn' ? subj.nameBn : subj.nameEn}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65">
                      {pLabel && (
                        <span className="font-semibold text-[#203A32] dark:text-[#D8B878]">
                          {pLabel}
                        </span>
                      )}
                      {typeof cnt === 'number' && (
                        <span className="font-mono tabular-nums">
                          {lang === 'bn' ? `${cnt}${countUnitBn}` : `${cnt}${countUnitEn ? ` ${countUnitEn}` : ''}`}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className="w-4 h-4 text-[#202824]/40 dark:text-[#F2EFE9]/40 group-hover:text-[#203A32] dark:group-hover:text-[#D8B878] shrink-0"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function FocusedSubjectHeader({
  subject,
  onBack,
  rightSlot,
}: {
  subject: Subject;
  onBack: () => void;
  rightSlot?: React.ReactNode;
}) {
  const { t, lang } = useLanguage();
  const pLabel = shortPaperLabel(subject.paper, t);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#FFFFFF] dark:bg-[#17211D] px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-semibold hover:border-[#203A32] dark:hover:border-[#D8B878] shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t('অন্য বিষয়', 'Back')}</span>
        </button>
        <div className="min-w-0">
          <p className="font-display text-sm sm:text-base font-bold truncate">
            {lang === 'bn' ? subject.nameBn : subject.nameEn}
          </p>
          {pLabel && (
            <p className="text-[11px] font-semibold text-[#203A32] dark:text-[#D8B878]">
              {pLabel}
            </p>
          )}
        </div>
      </div>
      {rightSlot && <div className="flex flex-wrap items-center gap-2">{rightSlot}</div>}
    </div>
  );
}
