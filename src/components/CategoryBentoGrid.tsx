import React from 'react';
import { useCatalog } from '../lib/catalog';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { RevealSection, ShimmerImage } from './MotionPrimitives';

export const CategoryBentoGrid: React.FC = () => {
  const { categories } = useCatalog();
  const { lang, t, navigateCategory } = useStore();

  // Pick 8 hero-showcase categories for balanced asymmetric bento + link to view all 11
  const bentoOrder = [
    'skin-care',
    'hair-care',
    'mom-baby',
    'oral-dental',
    'vitamins-supplements',
    'fragrances',
    'medicines-otc',
    'medical-devices',
  ];

  const featuredCats = bentoOrder
    .map((id) => categories.find((c) => c.id === id))
    .filter(Boolean) as typeof categories;

  const getSpanClasses = (id: string) => {
    switch (id) {
      case 'skin-care':
        return 'md:col-span-2 md:row-span-2 min-h-[280px] md:min-h-[420px]';
      case 'hair-care':
        return 'md:col-span-1 md:row-span-2 min-h-[260px] md:min-h-[420px]';
      case 'vitamins-supplements':
        return 'md:col-span-2 min-h-[220px]';
      default:
        return 'md:col-span-1 min-h-[210px]';
    }
  };

  return (
    <RevealSection className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider text-[#527A6B]">
            {lang === 'ar' ? 'تسوق حسب القسم' : 'Curated Departments'}
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-[#1F473D] sm:text-3xl">
            {lang === 'ar' ? 'أقسام الصيدلية الرئيسية' : 'Explore Pharmacy Categories'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => navigateCategory(null)}
          className="text-sm font-bold text-[#527A6B] underline-offset-4 hover:text-[#1F473D] hover:underline"
        >
          {lang === 'ar' ? 'عرض جميع الأقسام (١١)' : 'View all 11 departments'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 md:gap-5">
        {featuredCats.map((cat, idx) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.4, delay: idx * 0.04 }}
            onClick={() => navigateCategory(cat.id)}
            className={`group relative cursor-pointer overflow-hidden rounded-[26px] bg-[#EEF4F1] shadow-[0_8px_28px_rgba(31,71,61,0.06)] ${getSpanClasses(
              cat.id
            )}`}
          >
            <ShimmerImage
              src={cat.coverImage}
              alt={t(cat.name)}
              containerClassName="h-full w-full"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1F473D]/90 via-[#1F473D]/25 to-transparent transition-opacity duration-300 group-hover:from-[#1F473D]/95" />

            <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 text-white transition-transform duration-300 group-hover:-translate-y-1">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#E8B86D]">
                  {cat.subCategories.length}{' '}
                  {lang === 'ar' ? 'أقسام فرعية' : 'sub-categories'}
                </p>
                <h3 className="mt-0.5 truncate text-lg font-extrabold sm:text-xl">
                  {t(cat.name)}
                </h3>
                {(cat.id === 'skin-care' || cat.id === 'vitamins-supplements') && (
                  <p className="mt-1 line-clamp-2 max-w-md text-xs text-white/85">
                    {t(cat.description)}
                  </p>
                )}
              </div>

              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-all duration-200 group-hover:bg-[#E8B86D] group-hover:text-[#1F473D]">
                <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Remaining 3 boutique categories inline strip */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {categories.filter((c) =>
          ['personal-care', 'mens-care', 'makeup-beauty'].includes(c.id)
        ).map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => navigateCategory(cat.id)}
            className="group flex items-center gap-4 overflow-hidden rounded-[22px] border border-[#527A6B]/10 bg-[#EEF4F1]/60 p-3 text-start transition-all hover:bg-[#EEF4F1] hover:shadow-md"
          >
            <ShimmerImage
              src={cat.coverImage}
              alt={t(cat.name)}
              containerClassName="h-16 w-20 shrink-0 rounded-[16px]"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-base font-extrabold text-[#1F473D]">
                {t(cat.name)}
              </h3>
              <p className="mt-0.5 truncate text-xs text-[#6B7C76]">
                {cat.subCategories.slice(0, 3).map((s) => t(s.name)).join(' · ')}
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#527A6B] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
          </button>
        ))}
      </div>
    </RevealSection>
  );
};
