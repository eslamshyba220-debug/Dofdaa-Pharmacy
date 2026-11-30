import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HeroSlide } from '../types/pharmacy';

const HERO_KEY = 'dofdaa_hero_slides_v1';

const readSlides = (): HeroSlide[] => {
  try {
    const saved = localStorage.getItem(HERO_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.filter((slide) => slide.enabled) : [];
  } catch {
    return [];
  }
};

export const HeroSection: React.FC = () => {
  const { lang, t, navigateCategory } = useStore();
  const slides = useMemo(readSlides, []);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const goTo = (index: number) => {
    if (!slides.length) return;
    setActiveIndex((index + slides.length) % slides.length);
  };

  if (!slides.length) {
    return (
      <section className="relative overflow-hidden bg-[#eef4f1]">
        <div className="mx-auto flex min-h-[320px] max-w-[1320px] items-center px-5 py-14 sm:min-h-[430px] sm:px-8 lg:min-h-[520px]">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl">
            <p className="text-sm font-bold tracking-[0.16em] text-[#527A6B]">
              {lang === 'ar' ? 'صيدلية ضفدع' : 'DOFDAA PHARMACY'}
            </p>
            <h1 className="mt-3 text-4xl font-black leading-tight text-[#1F473D] sm:text-6xl">
              {lang === 'ar' ? 'صحتك وجمالك في مكان واحد' : 'Health and beauty, together'}
            </h1>
            <button
              type="button"
              onClick={() => navigateCategory(null)}
              className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-[#1F473D] px-6 py-3.5 text-sm font-bold text-white"
            >
              {lang === 'ar' ? 'تصفح الأقسام' : 'Browse Categories'}
              {lang === 'ar' ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
            </button>
          </motion.div>
        </div>
      </section>
    );
  }

  const active = slides[activeIndex] || slides[0];

  return (
    <section className="relative overflow-hidden bg-[#eef4f1]" aria-label={lang === 'ar' ? 'عروض صيدلية ضفدع' : 'Dofdaa promotions'}>
      <div className="relative h-[420px] sm:h-[500px] lg:h-[min(620px,calc(100vh-120px))]">
        <AnimatePresence mode="wait">
          <motion.article
            key={active.id}
            initial={{ opacity: 0.25, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            {active.desktopImage && (
              <img
                src={active.desktopImage}
                alt=""
                className="hidden h-full w-full object-cover object-center sm:block"
              />
            )}
            {active.mobileImage ? (
              <img src={active.mobileImage} alt="" className="h-full w-full object-cover object-center sm:hidden" />
            ) : active.desktopImage ? (
              <img src={active.desktopImage} alt="" className="h-full w-full object-cover object-center sm:hidden" />
            ) : null}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10251f]/60 via-transparent to-transparent sm:bg-gradient-to-r sm:from-[#10251f]/55 sm:via-[#10251f]/10 sm:to-transparent" />

            {(active.title.en || active.title.ar || active.subtitle.en || active.subtitle.ar) && (
              <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1320px] px-5 pb-10 text-white sm:px-8 sm:pb-14 lg:pb-16">
                {active.title.en || active.title.ar ? (
                  <h1 className="max-w-2xl text-3xl font-black leading-tight sm:text-5xl lg:text-6xl">{t(active.title)}</h1>
                ) : null}
                {active.subtitle.en || active.subtitle.ar ? (
                  <p className="mt-3 max-w-xl text-sm font-semibold text-white/90 sm:text-lg">{t(active.subtitle)}</p>
                ) : null}
                {active.linkCategoryId && (
                  <button
                    type="button"
                    onClick={() => navigateCategory(active.linkCategoryId || null)}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-black text-[#17372f] shadow-lg"
                  >
                    {lang === 'ar' ? 'تسوق العرض' : 'Shop the offer'}
                    {lang === 'ar' ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                  </button>
                )}
              </div>
            )}
          </motion.article>
        </AnimatePresence>

        {slides.length > 1 && (
          <>
            <button type="button" aria-label="Previous slide" onClick={() => goTo(activeIndex - 1)} className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-white/15 text-white backdrop-blur md:flex"><ArrowLeft className="h-5 w-5" /></button>
            <button type="button" aria-label="Next slide" onClick={() => goTo(activeIndex + 1)} className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-white/15 text-white backdrop-blur md:flex"><ArrowRight className="h-5 w-5" /></button>
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2 rounded-full bg-[#10251f]/20 px-3 py-2 backdrop-blur">
              {slides.map((slide, index) => (
                <button key={slide.id} type="button" aria-label={`Slide ${index + 1}`} onClick={() => goTo(index)} className={`h-1.5 rounded-full transition-all ${index === activeIndex ? 'w-8 bg-white' : 'w-1.5 bg-white/55'}`} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
