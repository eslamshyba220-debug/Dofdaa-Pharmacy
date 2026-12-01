import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCatalog } from '../lib/catalog';
import { useStore } from '../context/StoreContext';
import { ShimmerImage } from './MotionPrimitives';

const SLIDE_DURATION = 5500;

export const OffersCarousel: React.FC = () => {
  const { lang, t, navigateCategory } = useStore();
  const { heroSlides } = useCatalog();
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || heroSlides.length === 0) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % heroSlides.length);
    }, SLIDE_DURATION);
    return () => window.clearInterval(timer);
  }, [paused, heroSlides.length]);

  useEffect(() => {
    setActiveIdx((index) => Math.min(index, Math.max(0, heroSlides.length - 1)));
  }, [heroSlides.length]);

  const current = heroSlides[activeIdx];
  if (!current) return null;

  const handleNext = () => setActiveIdx((prev) => (prev + 1) % heroSlides.length);
  const handlePrev = () =>
    setActiveIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);

  return (
    <section
      className="mx-auto max-w-[1320px] px-4 py-4 sm:px-6 sm:py-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative overflow-hidden rounded-[28px] bg-[#1F473D] shadow-[0_20px_50px_rgba(31,71,61,0.12)]">
        <div className="relative grid min-h-[300px] grid-cols-1 items-center sm:min-h-[360px] lg:grid-cols-12">
          {/* Parallax Background / Media Side */}
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <ShimmerImage
                src={current.desktopImage || current.mobileImage}
                alt={t(current.title)}
                containerClassName="h-full w-full"
                className="h-full w-full object-cover"
              />
              {/* Measured Contrast Scrim ensuring 4.5:1 text legibility */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#1F473D]/95 via-[#1F473D]/75 to-[#1F473D]/25 rtl:bg-gradient-to-l" />
            </motion.div>
          </AnimatePresence>

          {/* Animated Text Entrance */}
          <div className="relative z-10 p-7 sm:p-10 lg:col-span-7 lg:p-14">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="text-xs font-bold tracking-wider text-[#E8B86D]">
                  {lang === 'ar' ? 'عروض صيدلية ضفدع' : 'Dofdaa Pharmacy Offers'}
                </p>
                <h2 className="mt-2.5 max-w-xl text-2xl font-extrabold leading-tight text-white text-balance sm:text-4xl">
                  {t(current.title)}
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#EEF4F1]/90 sm:text-base">
                  {t(current.subtitle)}
                </p>

                <button
                  type="button"
                  disabled={!current.linkCategoryId}
                  onClick={() => current.linkCategoryId && navigateCategory(current.linkCategoryId)}
                  className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#E8B86D] px-6 py-3 text-sm font-extrabold text-[#1F473D] shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-white"
                >
                  <span>{lang === 'ar' ? 'تسوق الآن' : 'Shop now'}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Navigation Arrows & Custom Progress-Bar Indicators */}
        <div className="relative z-10 flex items-center justify-between gap-4 bg-[#1F473D]/60 px-6 py-3 backdrop-blur-md sm:px-10">
          <div className="flex flex-1 items-center gap-2.5 max-w-sm">
            {heroSlides.map((slide, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setActiveIdx(idx)}
                  className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/25"
                >
                  {isActive && (
                    <motion.span
                      key={`${activeIdx}-${paused}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: paused ? 0.5 : 1 }}
                      transition={{ duration: SLIDE_DURATION / 1000, ease: 'linear' }}
                      style={{ transformOrigin: 'left' }}
                      className="absolute inset-0 rounded-full bg-[#E8B86D] rtl:origin-right"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous slide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#1F473D]"
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next slide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#1F473D]"
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
