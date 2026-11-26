import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { ShimmerImage } from './MotionPrimitives';
import { ProductCard } from './ProductCard';

export const ProductDetailPage: React.FC = () => {
  const {
    lang,
    t,
    selectedProductId,
    navigateHome,
    navigateCategory,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const product = useMemo(
    () => PRODUCTS.find((p) => p.id === selectedProductId) || PRODUCTS[0],
    [selectedProductId]
  );

  const category = useMemo(
    () => CATEGORIES.find((c) => c.id === product.categoryId),
    [product.categoryId]
  );

  const relatedProducts = useMemo(
    () =>
      PRODUCTS.filter(
        (p) => p.categoryId === product.categoryId && p.id !== product.id
      ).slice(0, 4),
    [product]
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [qty, setQty] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string>(
    product.variants?.[0] || product.size
  );
  const [activeTab, setActiveTab] = useState<'desc' | 'usage' | 'ingredients'>('desc');
  const mainImgRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveImageIdx(0);
    setZoomed(false);
    setQty(1);
    setSelectedVariant(product.variants?.[0] || product.size);
    setActiveTab('desc');
  }, [product]);

  const wishlisted = isWishlisted(product.id);
  const discountPct =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-[#FAFDFB] pb-24 md:pb-16">
      <div className="mx-auto max-w-[1320px] px-4 pt-6 sm:px-6">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6B7C76]">
          <button type="button" onClick={navigateHome} className="hover:text-[#1F473D]">
            {lang === 'ar' ? 'الرئيسية' : 'Home'}
          </button>
          <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
          {category && (
            <>
              <button
                type="button"
                onClick={() => navigateCategory(category.id)}
                className="hover:text-[#1F473D]"
              >
                {t(category.name)}
              </button>
              <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </>
          )}
          <span className="truncate font-bold text-[#1F473D]">{t(product.name)}</span>
        </nav>

        {/* Main 2-Column Split: Gallery Left + Purchase Module Right */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Gallery */}
          <div className="lg:col-span-6">
            <div
              ref={mainImgRef}
              onClick={() => setZoomed((z) => !z)}
              className="group relative aspect-[4/3] cursor-zoom-in overflow-hidden rounded-[28px] border border-[#527A6B]/10 bg-[#EEF4F1] shadow-sm"
            >
              <ShimmerImage
                src={product.gallery[activeImageIdx] || product.image}
                alt={t(product.name)}
                containerClassName="h-full w-full"
                className={`h-full w-full object-cover transition-transform duration-500 ${
                  zoomed ? 'scale-150' : 'group-hover:scale-105'
                } ${!product.inStock ? 'grayscale opacity-80' : ''}`}
              />
              <span className="absolute bottom-4 end-4 flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-xs font-bold text-[#1F473D] backdrop-blur-md">
                <ZoomIn className="h-3.5 w-3.5" />
                <span>{zoomed ? (lang === 'ar' ? 'تصغير' : 'Reset') : lang === 'ar' ? 'تكبير' : 'Zoom'}</span>
              </span>
            </div>

            {product.gallery.length > 1 && (
              <div className="mt-4 flex gap-3">
                {product.gallery.map((imgUrl, i) => (
                  <button
                    key={`${imgUrl}-${i}`}
                    type="button"
                    onClick={() => setActiveImageIdx(i)}
                    className={`overflow-hidden rounded-2xl border-2 transition-all ${
                      activeImageIdx === i
                        ? 'border-[#1F473D] scale-105'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <ShimmerImage
                      src={imgUrl}
                      alt=""
                      containerClassName="h-16 w-20"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contiguous Purchase Module */}
          <div className="lg:col-span-6">
            <div className="rounded-[28px] border border-[#527A6B]/12 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-extrabold tracking-wider text-[#527A6B]">
                  {product.brand}
                </span>
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1F473D] tabular-nums">
                  <Star className="h-4 w-4 fill-[#E8B86D] text-[#E8B86D]" />
                  <span>{product.rating.toFixed(1)}</span>
                  <span className="text-[#6B7C76]">({product.reviewCount})</span>
                </div>
              </div>

              <h1 className="mt-2 text-2xl font-extrabold leading-tight text-[#1F473D] sm:text-3xl">
                {t(product.name)}
              </h1>
              <p className="mt-1.5 text-sm font-medium text-[#6B7C76]">
                {t(product.shortNote)}
              </p>

              {/* Price Block */}
              <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y border-[#EEF4F1] py-4">
                <span className="text-3xl font-extrabold text-[#1F473D] tabular-nums">
                  {product.price}{' '}
                  <span className="text-base font-bold text-[#527A6B]">
                    {lang === 'ar' ? 'ج.م' : 'EGP'}
                  </span>
                </span>
                {product.oldPrice && (
                  <>
                    <span className="text-base text-[#6B7C76] line-through tabular-nums">
                      {product.oldPrice} {lang === 'ar' ? 'ج.م' : 'EGP'}
                    </span>
                    <span className="rounded-xl bg-[#E8B86D] px-2.5 py-1 text-xs font-extrabold text-[#1F473D] tabular-nums">
                      {lang === 'ar' ? `وفر ${discountPct}٪` : `Save ${discountPct}%`}
                    </span>
                  </>
                )}
              </div>

              {/* Variants / Size Selector */}
              <div className="mt-5">
                <p className="text-xs font-bold text-[#1F473D]">
                  {lang === 'ar' ? 'الحجم / الاختيار' : 'Size / Option'}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(product.variants || [product.size]).map((variant) => {
                    const active = selectedVariant === variant;
                    return (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`rounded-2xl border px-4 py-2 text-xs font-bold transition-colors ${
                          active
                            ? 'border-[#1F473D] bg-[#1F473D] text-white'
                            : 'border-[#527A6B]/20 bg-[#EEF4F1]/60 text-[#1F473D] hover:bg-[#EEF4F1]'
                        }`}
                      >
                        {variant}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Stepper & Actions */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="flex items-center rounded-2xl border border-[#527A6B]/20 bg-[#EEF4F1]/60 p-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-[#1F473D] transition-colors hover:bg-white"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-extrabold text-[#1F473D] tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => q + 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-[#1F473D] transition-colors hover:bg-white"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={() =>
                    addToCart(product, qty, selectedVariant, mainImgRef.current)
                  }
                  className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl px-6 text-sm font-extrabold shadow-lg transition-all ${
                    product.inStock
                      ? 'bg-[#1F473D] text-white hover:bg-[#527A6B] active:scale-[0.99]'
                      : 'cursor-not-allowed bg-slate-200 text-slate-500 shadow-none'
                  }`}
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>
                    {product.inStock
                      ? lang === 'ar'
                        ? 'أضف إلى السلة'
                        : 'Add to Bag'
                      : lang === 'ar'
                        ? 'نفذت الكمية'
                        : 'Out of Stock'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Save to wishlist"
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl border transition-colors ${
                    wishlisted
                      ? 'border-[#1F473D] bg-[#1F473D] text-[#E8B86D]'
                      : 'border-[#527A6B]/20 bg-white text-[#1F473D] hover:bg-[#EEF4F1]'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${wishlisted ? 'fill-[#E8B86D]' : ''}`} />
                </button>
              </div>

              {/* Suitable For Chips */}
              <div className="mt-6">
                <p className="text-xs font-bold text-[#6B7C76]">
                  {lang === 'ar' ? 'مناسب لـ:' : 'Suitable for:'}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.suitableFor.map((sf, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#EEF4F1] px-3 py-1.5 text-xs font-semibold text-[#1F473D]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#527A6B]" />
                      {t(sf)}
                    </span>
                  ))}
                </div>
              </div>

              {/* Delivery Guarantees */}
              <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl bg-[#EEF4F1]/70 p-4 text-xs font-semibold text-[#1F473D] sm:grid-cols-2">
                <div className="flex items-center gap-2.5">
                  <Truck className="h-4 w-4 text-[#527A6B]" />
                  <span>
                    {lang === 'ar'
                      ? 'توصيل مبرد خلال ساعتين'
                      : '2-Hour Chilled Delivery'}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#527A6B]" />
                  <span>
                    {lang === 'ar'
                      ? 'أصلي ١٠٠٪ برقم تشغيلة موثق'
                      : '100% Authentic Batch Verified'}
                  </span>
                </div>
              </div>

              {/* Clinical Info Tabs */}
              <div className="mt-7">
                <div className="flex gap-2 border-b border-[#EEF4F1]">
                  {[
                    {
                      id: 'desc' as const,
                      label: lang === 'ar' ? 'الوصف' : 'Description',
                    },
                    {
                      id: 'usage' as const,
                      label: lang === 'ar' ? 'طريقة الاستخدام' : 'How to Use',
                    },
                    {
                      id: 'ingredients' as const,
                      label: lang === 'ar' ? 'المكونات' : 'Ingredients',
                    },
                  ].map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`relative px-3 py-2.5 text-xs font-extrabold transition-colors sm:text-sm ${
                          active ? 'text-[#1F473D]' : 'text-[#6B7C76] hover:text-[#1F473D]'
                        }`}
                      >
                        {tab.label}
                        {active && (
                          <motion.span
                            layoutId="pdpTabUnderline"
                            className="absolute inset-x-0 bottom-0 h-0.5 bg-[#1F473D]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 text-sm leading-relaxed text-[#6B7C76]">
                  {activeTab === 'desc' && t(product.description)}
                  {activeTab === 'usage' && t(product.howToUse)}
                  {activeTab === 'ingredients' && t(product.ingredients)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Rail */}
        {relatedProducts.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-6 text-2xl font-extrabold text-[#1F473D]">
              {lang === 'ar' ? 'منتجات قد تعجبك أيضاً' : 'Complete Your Routine'}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
              {relatedProducts.map((rel, idx) => (
                <ProductCard key={rel.id} product={rel} index={idx} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Add-to-Cart Bar */}
      <div className="fixed inset-x-0 bottom-[62px] z-30 border-t border-[#527A6B]/15 bg-white/95 px-4 py-2.5 backdrop-blur-md md:hidden">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold text-[#6B7C76]">{selectedVariant}</p>
            <p className="text-base font-extrabold text-[#1F473D] tabular-nums">
              {product.price * qty} {lang === 'ar' ? 'ج.م' : 'EGP'}
            </p>
          </div>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() =>
              addToCart(product, qty, selectedVariant, mainImgRef.current)
            }
            className="flex h-11 flex-1 max-w-[210px] items-center justify-center gap-2 rounded-2xl bg-[#1F473D] px-5 text-xs font-extrabold text-white"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>
              {product.inStock
                ? lang === 'ar'
                  ? 'أضف للسلة'
                  : 'Add to Bag'
                : lang === 'ar'
                  ? 'نفذت الكمية'
                  : 'Sold Out'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
