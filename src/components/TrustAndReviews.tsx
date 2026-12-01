import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { WHY_CHOOSE_STATS } from '../data/storeContent';
import { useCatalog } from '../lib/catalog';
import { useStore } from '../context/StoreContext';
import { RevealSection } from './MotionPrimitives';

const AnimatedCounter: React.FC<{
  target: number;
  suffix: string;
}> = ({ target, suffix }) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const duration = 1100;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * target));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isInView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {val.toLocaleString()}
      {suffix}
    </span>
  );
};

export const TrustAndReviews: React.FC = () => {
  const { lang, t, navigateProduct } = useStore();
  const { reviews, products } = useCatalog();
  const [reviewIdx, setReviewIdx] = useState(0);

  useEffect(() => {
    setReviewIdx((index) => reviews.length ? index % reviews.length : 0);
  }, [reviews.length]);

  const currentReview = reviews[reviewIdx];
  const reviewProduct = currentReview
    ? products.find((product) => product.id === currentReview.productId)
    : undefined;

  if (WHY_CHOOSE_STATS.length === 0 && reviews.length === 0) return null;

  return (
    <div className="bg-gradient-to-b from-white to-[#EEF4F1]/65 py-12 sm:py-16">
      {/* Why Choose Us Animated Counters */}
      <RevealSection className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-bold tracking-wider text-[#527A6B]">
            {lang === 'ar' ? 'معايير الجودة الصيدلانية' : 'The Dofdaa Pharmacy Standard'}
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold text-[#1F473D] sm:text-3xl">
            {lang === 'ar' ? 'لماذا يثق بنا آلاف المرضى يومياً؟' : 'Why Families Trust Our Pharmacy'}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {WHY_CHOOSE_STATS.map((stat) => (
            <div
              key={stat.id}
              className="rounded-[24px] border border-[#527A6B]/10 bg-white p-6 text-center shadow-[0_8px_24px_rgba(31,71,61,0.04)]"
            >
              <p className="text-3xl font-extrabold text-[#1F473D] sm:text-4xl">
                <AnimatedCounter
                  target={stat.target}
                  suffix={lang === 'ar' && stat.arSuffix ? stat.arSuffix : stat.suffix}
                />
              </p>
              <p className="mt-2 text-sm font-bold text-[#527A6B]">{t(stat.label)}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#6B7C76]">
                {t(stat.detail)}
              </p>
            </div>
          ))}
        </div>
      </RevealSection>

      {/* Customer Reviews Carousel */}
      {currentReview && (
      <RevealSection className="mx-auto mt-12 max-w-[1320px] px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[28px] bg-[#1F473D] p-7 text-white shadow-xl sm:p-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-[#E8B86D]">
                <Quote className="h-6 w-6 opacity-80" />
                <span className="text-xs font-bold tracking-wider">
                  {lang === 'ar' ? 'تجارب موثقة من عملائنا' : 'Verified Patient Stories'}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentReview.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35 }}
                  className="mt-4"
                >
                  <div className="flex items-center gap-1">
                    {Array.from({ length: currentReview.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-[#E8B86D] text-[#E8B86D]"
                      />
                    ))}
                  </div>

                  <p className="mt-4 text-lg font-medium leading-relaxed text-white sm:text-2xl">
                    “{currentReview.comment}”
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
                    <span className="font-bold text-white">{currentReview.customerName}</span>
                    {reviewProduct && (
                      <>
                        <span aria-hidden="true" className="text-white/40">·</span>
                        <button
                          type="button"
                          onClick={() => navigateProduct(reviewProduct.id)}
                          className="font-semibold text-[#E8B86D] underline-offset-4 hover:underline"
                        >
                          {t(reviewProduct.name)}
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Carousel Controls */}
            <div className="flex items-center gap-3 self-end lg:self-center">
              <button
                type="button"
                aria-label="Previous review"
                onClick={() =>
                  setReviewIdx(
                    (i) => (i - 1 + reviews.length) % reviews.length
                  )
                }
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-[#E8B86D] hover:text-[#1F473D]"
              >
                <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
              </button>
              <button
                type="button"
                aria-label="Next review"
                onClick={() => setReviewIdx((i) => (i + 1) % reviews.length)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-[#E8B86D] hover:text-[#1F473D]"
              >
                <ChevronRight className="h-5 w-5 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </RevealSection>
      )}
    </div>
  );
};
