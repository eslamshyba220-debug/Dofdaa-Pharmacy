import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCatalog } from '../lib/catalog';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/pharmacy';
import { RevealSection } from './MotionPrimitives';
import { ProductCard } from './ProductCard';

interface RailProps {
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  items: Product[];
  onViewAll?: () => void;
  showCountdown?: boolean;
}

const ProductRailRow: React.FC<RailProps> = ({
  titleEn,
  titleAr,
  subtitleEn,
  subtitleAr,
  items,
  onViewAll,
  showCountdown = false,
}) => {
  const { lang } = useStore();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 18);

  useEffect(() => {
    if (!showCountdown) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 6 * 3600));
    }, 1000);
    return () => window.clearInterval(id);
  }, [showCountdown]);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const scrollByAmount = (dir: number) => {
    if (!scrollRef.current) return;
    const delta = lang === 'ar' ? -dir * 340 : dir * 340;
    scrollRef.current.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <RevealSection className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider text-[#527A6B]">
            {lang === 'ar' ? subtitleAr : subtitleEn}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-4">
            <h2 className="text-2xl font-extrabold text-[#1F473D] sm:text-3xl">
              {lang === 'ar' ? titleAr : titleEn}
            </h2>
            {showCountdown && (
              <div className="inline-flex items-center gap-2 rounded-2xl bg-[#1F473D] px-3.5 py-1.5 text-xs font-bold text-white tabular-nums shadow-sm">
                <Clock className="h-3.5 w-3.5 text-[#E8B86D]" />
                <span>{lang === 'ar' ? 'ينتهي خلال' : 'Ends in'}</span>
                <span className="font-mono text-[#E8B86D]">
                  {hrs}:{mins}:{secs}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="me-2 text-xs font-bold text-[#527A6B] hover:text-[#1F473D] hover:underline sm:text-sm"
            >
              {lang === 'ar' ? 'عرض الكل' : 'View all'}
            </button>
          )}
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll left"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#527A6B]/20 bg-white text-[#1F473D] transition-colors hover:bg-[#EEF4F1] sm:flex"
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll right"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#527A6B]/20 bg-white text-[#1F473D] transition-colors hover:bg-[#EEF4F1] sm:flex"
          >
            <ChevronRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-4 overflow-x-auto pb-4 sm:gap-5"
      >
        {items.map((product, idx) => (
          <div
            key={product.id}
            className="w-[230px] shrink-0 sm:w-[270px] lg:w-[290px]"
          >
            <ProductCard product={product} index={idx} />
          </div>
        ))}
      </div>
    </RevealSection>
  );
};

export const ProductRails: React.FC = () => {
  const { products } = useCatalog();
  const { navigateCategory } = useStore();

  const bestSellers = useMemo(
    () => products.filter((p) => p.isBestSeller).slice(0, 10),
    [products]
  );
  const newArrivals = useMemo(
    () => products.filter((p) => p.isNew || p.id.endsWith('-3')).slice(0, 10),
    [products]
  );
  const flashDeals = useMemo(
    () => products.filter((p) => p.isFlashDeal || Boolean(p.oldPrice)).slice(0, 10),
    [products]
  );

  return (
    <div>
      <ProductRailRow
        titleEn="Best Sellers"
        titleAr="الأكثر مبيعاً"
        subtitleEn="Most Trusted by Our Patients"
        subtitleAr="اختيارات عملائنا المفضلة"
        items={bestSellers}
        onViewAll={() => navigateCategory(null)}
      />

      <div className="bg-[#EEF4F1]/45">
        <ProductRailRow
          titleEn="Limited-Time Deals"
          titleAr="عروض لفترة محدودة"
          subtitleEn="Clinical Flash Savings"
          subtitleAr="تخفيضات حصرية اليوم"
          items={flashDeals}
          showCountdown
          onViewAll={() => navigateCategory('skin-care')}
        />
      </div>

      <ProductRailRow
        titleEn="New Arrivals"
        titleAr="وصلنا حديثاً"
        subtitleEn="Latest Dermatologist Formulas"
        subtitleAr="أحدث التركيبات الطبية"
        items={newArrivals}
        onViewAll={() => navigateCategory(null)}
      />
    </div>
  );
};
