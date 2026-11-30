import React, { useMemo, useState } from 'react';
import { useCatalog } from '../lib/catalog';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { HEALTH_CONCERNS } from '../data/storeContent';
import { useStore } from '../context/StoreContext';
import { RevealSection } from './MotionPrimitives';
import { ProductCard } from './ProductCard';

export const ConcernsAndBrands: React.FC = () => {
  const { products } = useCatalog();
  const { lang, t, navigateCategory, navigateSearch } = useStore();
  const [selectedConcern, setSelectedConcern] = useState<string>(HEALTH_CONCERNS[0]?.id || '');
  const [brands] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('dofdaa_brands_v1') || '[]');
    } catch {
      return [];
    }
  });

  const matchingProducts = useMemo(
    () =>
      products.filter((p) => p.concerns.includes(selectedConcern)).slice(0, 4),
    [selectedConcern, products]
  );

  const activeConcernObj = HEALTH_CONCERNS.find((c) => c.id === selectedConcern);

  return (
    <div>
      {/* Shop By Concern */}
      <RevealSection className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-12">
        <div className="rounded-[28px] border border-[#527A6B]/12 bg-[#EEF4F1]/65 p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-wider text-[#527A6B]">
                {lang === 'ar' ? 'حلول مستهدفة' : 'Targeted Clinical Care'}
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-[#1F473D] sm:text-3xl">
                {lang === 'ar' ? 'تسوق حسب المشكلة الصحية' : 'Shop by Health & Skin Concern'}
              </h2>
            </div>

            {activeConcernObj && (
              <button
                type="button"
                onClick={() =>
                  navigateCategory(activeConcernObj.categoryId, null, selectedConcern)
                }
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1F473D] hover:text-[#527A6B]"
              >
                <span>
                  {lang === 'ar' ? 'عرض جميع المنتجات المناسبة' : 'View all matching'}
                </span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            )}
          </div>

          {/* Interactive Filter Buttons */}
          <div className="mt-6 flex flex-wrap gap-2.5">
            {HEALTH_CONCERNS.map((concern) => {
              const active = concern.id === selectedConcern;
              return (
                <button
                  key={concern.id}
                  type="button"
                  onClick={() => setSelectedConcern(concern.id)}
                  className={`rounded-2xl px-4 py-2.5 text-xs font-bold whitespace-nowrap transition-all duration-200 sm:text-sm ${
                    active
                      ? 'bg-[#1F473D] text-white shadow-md'
                      : 'border border-[#527A6B]/15 bg-white text-[#1F473D] hover:border-[#527A6B]/40 hover:bg-white'
                  }`}
                >
                  {t(concern.label)}
                </button>
              );
            })}
          </div>

          {/* Filtered Preview Grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedConcern}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {matchingProducts.map((prod, idx) => (
                <ProductCard key={prod.id} product={prod} index={idx} />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </RevealSection>

      {/* Infinite Scrolling Trusted Brands Marquee */}
      <section className="overflow-hidden border-y border-[#527A6B]/10 bg-white py-10">
        <div className="mx-auto mb-6 max-w-[1320px] px-4 text-center sm:px-6">
          <p className="text-xs font-bold tracking-wider text-[#6B7C76]">
            {lang === 'ar'
              ? 'شركاؤنا من العلامات الطبية العالمية'
              : 'Authorized Partners & Global Clinical Brands'}
          </p>
        </div>

        <div className="relative overflow-hidden">
          {brands.length > 0 && (
            <div className="animate-marquee flex items-center gap-6 sm:gap-10">
              {[...brands, ...brands].map((brand: { id: string; name: string; origin?: string; logo?: string }, i: number) => (
                <button
                  type="button"
                  key={`${brand.id}-${i}`}
                  onClick={() => navigateSearch(brand.name)}
                  className="flex min-w-[180px] flex-col items-center justify-center rounded-[20px] border border-[#527A6B]/10 bg-[#EEF4F1]/50 px-6 py-4 text-center transition-colors hover:bg-[#EEF4F1]"
                >
                  {brand.logo ? (
                    <img src={brand.logo} alt={brand.name} className="h-12 max-w-[150px] object-contain" />
                  ) : (
                    <span className="text-base font-extrabold tracking-tight text-[#1F473D]">{brand.name}</span>
                  )}
                  {brand.origin && <span className="mt-1 text-[11px] font-medium text-[#6B7C76]">{brand.origin}</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
