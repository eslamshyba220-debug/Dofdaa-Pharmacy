import React, { useEffect, useMemo, useState } from 'react';
import { useCatalog } from '../lib/catalog';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { HEALTH_CONCERNS } from '../data/storeContent';
import { useStore } from '../context/StoreContext';
import { EmptyIllustration, ShimmerImage } from './MotionPrimitives';
import { ProductCard } from './ProductCard';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export const CategoryPage: React.FC = () => {
  const { categories, products } = useCatalog();
  const {
    lang,
    t,
    selectedCategoryId,
    selectedSubCategoryId,
    selectedConcernId,
    navigateHome,
    navigateCategory,
  } = useStore();

  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(3500);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);

  useEffect(() => {
    setSelectedBrands([]);
    setMaxPrice(3500);
    setInStockOnly(false);
    setVisibleCount(12);
  }, [selectedCategoryId, selectedSubCategoryId, selectedConcernId, products]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) || null,
    [selectedCategoryId, categories]
  );

  const categoryProductsPool = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategoryId && p.categoryId !== selectedCategoryId) return false;
      if (selectedSubCategoryId && p.subCategoryId !== selectedSubCategoryId)
        return false;
      if (selectedConcernId && !p.concerns.includes(selectedConcernId)) return false;
      return true;
    });
  }, [selectedCategoryId, selectedSubCategoryId, selectedConcernId]);

  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    categoryProductsPool.forEach((p) => set.add(p.brand));
    return Array.from(set).sort();
  }, [categoryProductsPool]);

  const filteredProducts = useMemo(() => {
    const list = categoryProductsPool.filter((p) => {
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand))
        return false;
      if (p.price > maxPrice) return false;
      if (inStockOnly && !p.inStock) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [categoryProductsPool, selectedBrands, maxPrice, inStockOnly, sortBy]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetFilters = () => {
    setSelectedBrands([]);
    setMaxPrice(3500);
    setInStockOnly(false);
    if (selectedSubCategoryId || selectedConcernId) {
      navigateCategory(selectedCategoryId, null, null);
    }
  };

  const activeFilterCount =
    selectedBrands.length +
    (maxPrice < 3500 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (selectedSubCategoryId ? 1 : 0) +
    (selectedConcernId ? 1 : 0);

  const FilterPanelContent = (
    <div className="space-y-6">
      {/* Price Slider */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold text-[#1F473D]">
          <span>{lang === 'ar' ? 'الحد الأقصى للسعر' : 'Max Price'}</span>
          <span className="tabular-nums text-[#527A6B]">
            {maxPrice.toLocaleString()} {lang === 'ar' ? 'ج.م' : 'EGP'}
          </span>
        </div>
        <input
          type="range"
          min={100}
          max={3500}
          step={50}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-3 w-full accent-[#1F473D]"
        />
        <div className="mt-1 flex justify-between text-[11px] text-[#6B7C76] tabular-nums">
          <span>100</span>
          <span>3,500 {lang === 'ar' ? 'ج.م' : 'EGP'}</span>
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-[#EEF4F1] pt-5">
        <label className="flex cursor-pointer items-center justify-between text-sm font-semibold text-[#1F473D]">
          <span>{lang === 'ar' ? 'المتوفر فقط' : 'In Stock Only'}</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded border-[#527A6B] accent-[#1F473D]"
          />
        </label>
      </div>

      {/* Brands */}
      {availableBrands.length > 0 && (
        <div className="border-t border-[#EEF4F1] pt-5">
          <h3 className="text-xs font-extrabold text-[#1F473D]">
            {lang === 'ar' ? 'العلامة التجارية' : 'Brands'}
          </h3>
          <div className="mt-3 max-h-52 space-y-2.5 overflow-y-auto pe-1">
            {availableBrands.map((brand) => (
              <label
                key={brand}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-[#1F473D]"
              >
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                  className="h-4 w-4 rounded border-[#527A6B] accent-[#1F473D]"
                />
                <span className="truncate">{brand}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Concern Filter */}
      <div className="border-t border-[#EEF4F1] pt-5">
        <h3 className="text-xs font-extrabold text-[#1F473D]">
          {lang === 'ar' ? 'المشكلة المستهدفة' : 'Concern'}
        </h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {HEALTH_CONCERNS.map((c) => {
            const active = selectedConcernId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() =>
                  navigateCategory(
                    selectedCategoryId,
                    selectedSubCategoryId,
                    active ? null : c.id
                  )
                }
                className={`rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#1F473D] text-white'
                    : 'bg-[#EEF4F1] text-[#1F473D] hover:bg-[#DDE9E3]'
                }`}
              >
                {t(c.label)}
              </button>
            );
          })}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full rounded-2xl border border-[#527A6B]/25 py-2.5 text-xs font-bold text-[#1F473D] hover:bg-[#EEF4F1]"
        >
          {lang === 'ar' ? 'إعادة ضبط الفلاتر' : 'Reset All Filters'}
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFDFB] pb-16">
      {/* Category Banner Header */}
      <div className="relative overflow-hidden bg-[#1F473D]">
        {activeCategory ? (
          <ShimmerImage
            src={activeCategory.coverImage}
            alt={t(activeCategory.name)}
            containerClassName="absolute inset-0 h-full w-full"
            className="h-full w-full object-cover opacity-35"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-[#1F473D] to-[#527A6B]" />
        )}
        <div className="relative mx-auto max-w-[1320px] px-4 py-10 text-white sm:px-6 sm:py-14">
          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#EEF4F1]/80">
            <button type="button" onClick={navigateHome} className="hover:text-white">
              {lang === 'ar' ? 'الرئيسية' : 'Home'}
            </button>
            <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
            <button
              type="button"
              onClick={() => navigateCategory(null)}
              className="hover:text-white"
            >
              {lang === 'ar' ? 'الأقسام' : 'Categories'}
            </button>
            {activeCategory && (
              <>
                <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                <span className="font-bold text-[#E8B86D]">
                  {t(activeCategory.name)}
                </span>
              </>
            )}
          </nav>

          <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
            {activeCategory
              ? t(activeCategory.name)
              : lang === 'ar'
                ? 'جميع منتجات الصيدلية'
                : 'All Pharmacy Essentials'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#EEF4F1]/90 sm:text-base">
            {activeCategory
              ? t(activeCategory.description)
              : lang === 'ar'
                ? 'تصفح مجموعتنا الكاملة من العناية بالبشرة والشعر والفيتامينات والأجهزة الطبية.'
                : 'Browse our complete catalog across clinical skincare, supplements, baby care, and diagnostics.'}
          </p>
        </div>
      </div>

      {/* Category Switcher Strip + Sub-category Chips */}
      <div className="border-b border-[#527A6B]/10 bg-white">
        <div className="mx-auto max-w-[1320px] px-4 py-3 sm:px-6">
          {/* Main Categories Horizontal Pills if viewing all or switching quickly */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => navigateCategory(null)}
              className={`shrink-0 rounded-2xl px-4 py-2 text-xs font-bold transition-colors ${
                !selectedCategoryId
                  ? 'bg-[#1F473D] text-white'
                  : 'bg-[#EEF4F1] text-[#1F473D] hover:bg-[#DDE9E3]'
              }`}
            >
              {lang === 'ar' ? 'الكل' : 'All'}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigateCategory(cat.id)}
                className={`shrink-0 rounded-2xl px-4 py-2 text-xs font-bold transition-colors ${
                  selectedCategoryId === cat.id
                    ? 'bg-[#1F473D] text-white'
                    : 'bg-[#EEF4F1] text-[#1F473D] hover:bg-[#DDE9E3]'
                }`}
              >
                {t(cat.name)}
              </button>
            ))}
          </div>

          {/* Sub-Categories of Active Category */}
          {activeCategory && activeCategory.subCategories.length > 0 && (
            <div className="no-scrollbar mt-2.5 flex items-center gap-2 overflow-x-auto border-t border-[#EEF4F1] pt-2.5">
              <button
                type="button"
                onClick={() => navigateCategory(activeCategory.id, null, selectedConcernId)}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                  !selectedSubCategoryId
                    ? 'bg-[#527A6B] text-white'
                    : 'text-[#6B7C76] hover:bg-[#EEF4F1] hover:text-[#1F473D]'
                }`}
              >
                {lang === 'ar' ? 'كل الأقسام الفرعية' : 'All Sub-categories'}
              </button>
              {activeCategory.subCategories.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() =>
                    navigateCategory(activeCategory.id, sub.id, selectedConcernId)
                  }
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                    selectedSubCategoryId === sub.id
                      ? 'bg-[#527A6B] text-white'
                      : 'text-[#6B7C76] hover:bg-[#EEF4F1] hover:text-[#1F473D]'
                  }`}
                >
                  {t(sub.name)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content: Sidebar + Grid */}
      <div className="mx-auto mt-8 grid max-w-[1320px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28 rounded-[24px] border border-[#527A6B]/10 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-base font-extrabold text-[#1F473D]">
              {lang === 'ar' ? 'تصفية النتائج' : 'Refine Products'}
            </h2>
            {FilterPanelContent}
          </div>
        </aside>

        {/* Product Grid Area */}
        <div className="lg:col-span-9">
          {/* Toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#527A6B]/20 bg-white px-4 py-2.5 text-xs font-bold text-[#1F473D] lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>{lang === 'ar' ? 'الفلاتر' : 'Filters'}</span>
                {activeFilterCount > 0 && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1F473D] text-[10px] text-white tabular-nums">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <p className="text-sm font-semibold text-[#6B7C76] tabular-nums">
                {filteredProducts.length}{' '}
                {lang === 'ar' ? 'منتج متاح' : 'products'}
              </p>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label={lang === 'ar' ? 'ترتيب حسب' : 'Sort by'}
              className="rounded-2xl border border-[#527A6B]/20 bg-white px-4 py-2.5 text-xs font-bold text-[#1F473D] focus:border-[#527A6B] focus:outline-none"
            >
              <option value="featured">
                {lang === 'ar' ? 'الترتيب: المختارة' : 'Sort: Featured'}
              </option>
              <option value="price-asc">
                {lang === 'ar' ? 'السعر: من الأقل للأعلى' : 'Price: Low to High'}
              </option>
              <option value="price-desc">
                {lang === 'ar' ? 'السعر: من الأعلى للأقل' : 'Price: High to Low'}
              </option>
              <option value="rating">
                {lang === 'ar' ? 'الأعلى تقييماً' : 'Top Rated'}
              </option>
            </select>
          </div>

          {/* Active Filter Chips */}
          {activeFilterCount > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {selectedBrands.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => toggleBrand(b)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#EEF4F1] px-3 py-1.5 text-xs font-bold text-[#1F473D]"
                >
                  <span>{b}</span>
                  <X className="h-3 w-3" />
                </button>
              ))}
              {maxPrice < 3500 && (
                <button
                  type="button"
                  onClick={() => setMaxPrice(3500)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#EEF4F1] px-3 py-1.5 text-xs font-bold text-[#1F473D]"
                >
                  <span>≤ {maxPrice} EGP</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              {inStockOnly && (
                <button
                  type="button"
                  onClick={() => setInStockOnly(false)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#EEF4F1] px-3 py-1.5 text-xs font-bold text-[#1F473D]"
                >
                  <span>{lang === 'ar' ? 'متوفر فقط' : 'In Stock'}</span>
                  <X className="h-3 w-3" />
                </button>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-bold text-[#527A6B] underline"
              >
                {lang === 'ar' ? 'مسح الكل' : 'Clear all'}
              </button>
            </div>
          )}

          {/* Product Grid or Empty State */}
          {displayedProducts.length === 0 ? (
            <div className="rounded-[28px] border border-[#527A6B]/10 bg-white p-12 text-center">
              <EmptyIllustration type="search" />
              <h3 className="mt-5 text-lg font-extrabold text-[#1F473D]">
                {lang === 'ar' ? 'لا توجد منتجات مطابقة' : 'No matching products'}
              </h3>
              <p className="mt-1.5 text-sm text-[#6B7C76]">
                {lang === 'ar'
                  ? 'جرب توسيع نطاق السعر أو إزالة بعض الفلاتر.'
                  : 'Try expanding your price range or clearing a few filters.'}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-2xl bg-[#1F473D] px-6 py-3 text-xs font-bold text-white"
              >
                {lang === 'ar' ? 'إظهار كل المنتجات' : 'Reset Filters'}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 sm:gap-5">
                {displayedProducts.map((product, idx) => (
                  <ProductCard key={product.id} product={product} index={idx} />
                ))}
              </div>

              {hasMore && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="rounded-2xl border border-[#527A6B]/25 bg-white px-8 py-3.5 text-sm font-bold text-[#1F473D] shadow-sm transition-colors hover:bg-[#EEF4F1]"
                  >
                    {lang === 'ar'
                      ? `تحميل المزيد (${filteredProducts.length - visibleCount})`
                      : `Load More Products (${filteredProducts.length - visibleCount})`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFilterOpen(false)}
              className="absolute inset-0 bg-[#1F473D]/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-[28px] bg-white p-6 shadow-2xl"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#1F473D]">
                  {lang === 'ar' ? 'تصفية المنتجات' : 'Filter Products'}
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EEF4F1] text-[#1F473D]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {FilterPanelContent}
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="mt-6 w-full rounded-2xl bg-[#1F473D] py-3.5 text-sm font-bold text-white"
              >
                {lang === 'ar'
                  ? `عرض ${filteredProducts.length} منتج`
                  : `Show ${filteredProducts.length} Results`}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
