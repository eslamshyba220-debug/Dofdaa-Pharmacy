import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ShimmerImage } from './MotionPrimitives';

const HERO_PRODUCTS = [
  {
    id: 'skin-4',
    image: '/src/assets/images/prod_sunscreen_hero_1795621952946.jpg',
    label: { en: 'Invisible SPF 50+', ar: 'واقي شمس SPF 50+' },
    price: 740,
    posClass: 'top-4 start-2 sm:start-6 w-36 sm:w-44 z-20',
    depth: 18,
    floatDelay: 0,
  },
  {
    id: 'skin-1',
    image: '/src/assets/images/prod_cleanser_hero_1795621953756.jpg',
    label: { en: 'Foaming Cleanser', ar: 'غسول رغوي لطيف' },
    price: 465,
    posClass: 'top-2 end-2 sm:end-8 w-32 sm:w-40 z-10',
    depth: -14,
    floatDelay: 0.7,
  },
  {
    id: 'vit-4',
    image: '/src/assets/images/prod_collagen_hero_1795622047756.jpg',
    label: { en: 'Marine Collagen', ar: 'كولاجين بحري' },
    price: 1580,
    posClass: 'top-1/2 start-1/2 -translate-x-1/2 -translate-y-1/2 w-40 sm:w-52 z-30',
    depth: 26,
    floatDelay: 0.35,
  },
  {
    id: 'vit-1',
    image: '/src/assets/images/cat_vitamins_1795621950206.jpg',
    label: { en: 'Omega-3 & D3', ar: 'أوميجا ٣ وفيتامين د' },
    price: 1120,
    posClass: 'bottom-4 start-4 sm:start-10 w-36 sm:w-44 z-20',
    depth: -20,
    floatDelay: 1.1,
  },
  {
    id: 'frag-1',
    image: '/src/assets/images/cat_fragrances_1795621952458.jpg',
    label: { en: "Ambre d'Or EDP", ar: 'عطر أمبر دور' },
    price: 2850,
    posClass: 'bottom-2 end-4 sm:end-10 w-32 sm:w-40 z-20',
    depth: 15,
    floatDelay: 1.5,
  },
];

export const HeroSection: React.FC = () => {
  const { lang, t, navigateCategory, navigateProduct, setIsQuizOpen } = useStore();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 110, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 110, damping: 20 });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });
  const scrollParallax = useTransform(scrollYProgress, [0, 1], [0, 48]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden bg-gradient-to-b from-[#EEF4F1] via-[#F7FAF8] to-white pt-8 pb-12 sm:pt-12 sm:pb-16"
    >
      {/* Organic Background Blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <motion.div
          animate={{ scale: [1, 1.06, 1], rotate: [0, 6, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 -end-20 h-[420px] w-[420px] rounded-[42%_58%_62%_38%/45%_45%_55%_55%] bg-[#527A6B]/10 blur-2xl"
        />
        <motion.div
          animate={{ scale: [1, 1.08, 1], rotate: [0, -8, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-24 -start-20 h-[360px] w-[360px] rounded-[58%_42%_38%_62%/55%_45%_55%_45%] bg-[#E8B86D]/15 blur-2xl"
        />
      </div>

      <div className="relative mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        {/* Left: Headline, Subtext & Dual CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <p className="text-sm font-bold tracking-wide text-[#527A6B]">
            {lang === 'ar'
              ? 'صيدلية ضفدع الإكلينيكية · توصيل خلال ساعتين'
              : 'Dofdaa Pharmacy · 2-Hour Express Care'}
          </p>

          <h1 className="mt-3 text-[36px] font-extrabold leading-[1.12] tracking-tight text-[#1F473D] text-balance sm:text-[48px] lg:text-[58px]">
            {lang === 'ar'
              ? 'صحتك وجمالك في مكان واحد'
              : 'Your health & beauty in one place'}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#6B7C76] sm:text-lg">
            {lang === 'ar'
              ? 'أكثر من ١٢,٥٠٠ منتج أصلي معتمد من أطباء الجلدية والفيتامينات ومستلزمات الأم والطفل، تصلك مبردة إلى باب منزلك.'
              : 'Discover 12,500+ dermatologist-approved skincare, clean supplements, mom & baby care, and home diagnostics delivered chilled to your door.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigateCategory('skin-care')}
              className="inline-flex items-center gap-2.5 rounded-[20px] bg-[#1F473D] px-7 py-4 text-sm font-bold text-white shadow-[0_12px_28px_rgba(31,71,61,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#527A6B] whitespace-nowrap"
            >
              <span>{lang === 'ar' ? 'تسوق الآن' : 'Shop Now'}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>

            <button
              type="button"
              onClick={() => setIsQuizOpen(true)}
              className="inline-flex items-center gap-2 rounded-[20px] border border-[#527A6B]/25 bg-white/80 px-6 py-4 text-sm font-bold text-[#1F473D] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#527A6B] hover:bg-white whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4 text-[#E8B86D]" />
              <span>{lang === 'ar' ? 'اكتشف منتجك المثالي' : 'Find My Product'}</span>
            </button>
          </div>

          {/* Clean Inline Trust Proof Strip (Zero-pill discipline) */}
          <div className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#527A6B]/15 pt-5 text-xs font-semibold text-[#6B7C76] sm:text-sm">
            <span>{lang === 'ar' ? '١٠٠٪ منتجات أصلية' : '100% EDA Authentic'}</span>
            <span aria-hidden="true">·</span>
            <span>{lang === 'ar' ? 'شحن مجاني فوق ٧٥٠ ج.م' : 'Free Delivery 750+ EGP'}</span>
            <span aria-hidden="true">·</span>
            <span>{lang === 'ar' ? 'استشارة صيدلي ٢٤/٧' : '24/7 Pharmacist Advice'}</span>
          </div>
        </motion.div>

        {/* Right: Floating Product Composition on Organic Sage Blobs + Parallax */}
        <motion.div
          style={{ y: scrollParallax }}
          className="relative h-[380px] sm:h-[460px] lg:col-span-6 lg:h-[500px]"
        >
          {/* Central Organic Green Blob */}
          <svg
            viewBox="0 0 500 500"
            className="pointer-events-none absolute inset-0 m-auto h-[92%] w-[92%] text-[#DCEAE3]"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M418.5,295.5Q399,341,365,375.5Q331,410,285.5,429Q240,448,187,440Q134,432,96.5,392.5Q59,353,48.5,299.5Q38,246,55,193.5Q72,141,111,105.5Q150,70,200,51.5Q250,33,303,48.5Q356,64,394.5,103.5Q433,143,435.5,196.5Q438,250,418.5,295.5Z"
            />
          </svg>
          <svg
            viewBox="0 0 500 500"
            className="pointer-events-none absolute inset-0 m-auto h-[72%] w-[72%] text-[#527A6B]/15"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M402,315Q368,380,304,408.5Q240,437,178.5,405.5Q117,374,83.5,312Q50,250,79.5,185.5Q109,121,174.5,87Q240,53,308,84.5Q376,116,406,183Q436,250,402,315Z"
            />
          </svg>

          {/* 5 Floating Product Cards */}
          {HERO_PRODUCTS.map((item) => {
            const px = useTransform(smoothX, [-0.5, 0.5], [-item.depth, item.depth]);
            const py = useTransform(smoothY, [-0.5, 0.5], [-item.depth, item.depth]);

            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => navigateProduct(item.id)}
                style={{ x: px, y: py }}
                whileHover={{ scale: 1.06, zIndex: 40 }}
                className={`group absolute cursor-pointer rounded-[24px] border border-white/80 bg-white/85 p-2 text-start shadow-[0_18px_40px_rgba(31,71,61,0.12)] backdrop-blur-md transition-shadow hover:shadow-[0_24px_50px_rgba(31,71,61,0.2)] ${item.posClass}`}
              >
                <motion.div
                  animate={{ y: [0, -7, 0] }}
                  transition={{
                    duration: 4.2,
                    delay: item.floatDelay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <ShimmerImage
                    src={item.image}
                    alt={t(item.label)}
                    containerClassName="aspect-square w-full rounded-[18px]"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="mt-2 px-1 pb-0.5">
                    <p className="truncate text-[11px] font-bold text-[#1F473D]">
                      {t(item.label)}
                    </p>
                    <p className="text-[11px] font-bold text-[#527A6B] tabular-nums">
                      {item.price} {lang === 'ar' ? 'ج.م' : 'EGP'}
                    </p>
                  </div>
                </motion.div>
              </motion.button>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};
