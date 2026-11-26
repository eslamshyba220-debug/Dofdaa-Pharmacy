import React from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { RevealSection } from './MotionPrimitives';

export const QuizBanner: React.FC = () => {
  const { lang, setIsQuizOpen } = useStore();

  return (
    <RevealSection className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 sm:py-10">
      <div className="relative overflow-hidden rounded-[28px] border border-[#527A6B]/15 bg-gradient-to-r from-[#EEF4F1] via-[#F4F8F6] to-[#E5EFEA] p-7 shadow-[0_14px_40px_rgba(31,71,61,0.06)] sm:p-10">
        {/* Soft decorative blob */}
        <div
          className="pointer-events-none absolute -end-16 -top-16 h-64 w-64 rounded-full bg-[#E8B86D]/20 blur-2xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col items-center justify-between gap-8 md:flex-row">
          <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-start">
            <motion.img
              src="/dofdaa-guided-match.png"
              alt="Dr. Frog Pharmacist Match"
              animate={{ y: [0, -7, 0], rotate: [0, 1.5, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="h-36 w-36 shrink-0 rounded-3xl object-contain sm:h-44 sm:w-44"
            />

            <div className="max-w-xl">
              <p className="text-xs font-bold tracking-wider text-[#527A6B]">
                {lang === 'ar' ? 'مرشدك الصيدلي الذكي' : 'Guided Pharmacist Match'}
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold text-[#1F473D] text-balance sm:text-3xl">
                {lang === 'ar'
                  ? 'غير متأكد أي منتج يناسب بشرتك أو شعرك؟'
                  : 'Not sure which formula fits your skin or wellness goal?'}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6B7C76] sm:text-base">
                {lang === 'ar'
                  ? 'أجب عن ٣ أسئلة سريعة مع دكتور ضفدوع ليختار لك روتين الصيدلية الأنسب لحالتك وميزانيتك.'
                  : 'Answer 3 quick questions with Dr. Frog and get a personalized clinical routine matched to your skin type, concern, and budget.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsQuizOpen(true)}
            className="inline-flex shrink-0 items-center gap-2.5 rounded-[20px] bg-[#1F473D] px-7 py-4 text-sm font-extrabold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#527A6B] whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4 text-[#E8B86D]" />
            <span>
              {lang === 'ar' ? 'ابدأ الاختبار الآن' : 'Find My Perfect Product'}
            </span>
          </button>
        </div>
      </div>
    </RevealSection>
  );
};
