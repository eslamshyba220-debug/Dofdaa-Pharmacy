import React, { useMemo, useState } from 'react';
import { useCatalog } from '../lib/catalog';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Heart, LogOut, Package, Sparkles, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AnimatedFrogMascot, EmptyIllustration } from './MotionPrimitives';
import { ProductCard } from './ProductCard';

export const QuizModal: React.FC = () => {
  const { products } = useCatalog();
  const { lang, isQuizOpen, setIsQuizOpen } = useStore();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<'skin' | 'hair' | 'vitamins' | 'baby'>('skin');
  const [concern, setConcern] = useState<'hydration' | 'acne' | 'protection'>('hydration');
  const [budget, setBudget] = useState<'all' | 'under600'>('all');

  const recommendations = useMemo(() => {
    const catMap: Record<typeof goal, string> = {
      skin: 'skin-care',
      hair: 'hair-care',
      vitamins: 'vitamins-supplements',
      baby: 'mom-baby',
    };
    return products.filter((p) => {
      if (p.categoryId !== catMap[goal]) return false;
      if (budget === 'under600' && p.price > 650) return false;
      return true;
    }).slice(0, 4);
  }, [goal, budget, products]);

  const resetAndClose = () => {
    setIsQuizOpen(false);
    window.setTimeout(() => setStep(0), 250);
  };

  return (
    <AnimatePresence>
      {isQuizOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
            className="absolute inset-0 bg-[#1F473D]/45 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-[#527A6B]">
                <Sparkles className="h-4 w-4 text-[#E8B86D]" />
                <span>
                  {lang === 'ar'
                    ? 'مرشد دكتور ضفدوع لاختيار منتجك'
                    : 'Dr. Frog Personalized Product Finder'}
                </span>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EEF4F1] text-[#1F473D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {step < 3 ? (
              <div className="mt-5">
                <div className="flex items-center gap-4 rounded-2xl bg-[#EEF4F1]/80 p-4">
                  <AnimatedFrogMascot className="h-20 w-20 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-[#527A6B]">
                      {lang === 'ar' ? `السؤال ${step + 1} من ٣` : `Step ${step + 1} of 3`}
                    </p>
                    <h3 className="mt-0.5 text-lg font-extrabold text-[#1F473D]">
                      {step === 0 &&
                        (lang === 'ar'
                          ? 'ما هو هدفك الأساسي اليوم؟'
                          : 'What are you shopping for today?')}
                      {step === 1 &&
                        (lang === 'ar'
                          ? 'ما النتيجة التي تبحث عنها؟'
                          : 'Which clinical benefit matters most?')}
                      {step === 2 &&
                        (lang === 'ar'
                          ? 'ما هي الميزانية المفضلة للمنتج؟'
                          : 'What is your preferred price range?')}
                    </h3>
                  </div>
                </div>

                {step === 0 && (
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      {
                        id: 'skin' as const,
                        en: 'Glowing & Clear Skin Care',
                        ar: 'نضارة وصفاء البشرة',
                      },
                      {
                        id: 'hair' as const,
                        en: 'Stronger, Fuller Hair',
                        ar: 'تقوية الشعر ومنع التساقط',
                      },
                      {
                        id: 'vitamins' as const,
                        en: 'Daily Energy & Immunity',
                        ar: 'الفيتامينات والمناعة اليومية',
                      },
                      {
                        id: 'baby' as const,
                        en: 'Gentle Mom & Baby Care',
                        ar: 'العناية بالطفل والأم',
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setGoal(opt.id);
                          setStep(1);
                        }}
                        className={`rounded-2xl border p-4 text-start text-sm font-bold transition-all ${
                          goal === opt.id
                            ? 'border-[#1F473D] bg-[#EEF4F1] text-[#1F473D]'
                            : 'border-[#527A6B]/15 text-[#1F473D] hover:border-[#527A6B]'
                        }`}
                      >
                        {lang === 'ar' ? opt.ar : opt.en}
                      </button>
                    ))}
                  </div>
                )}

                {step === 1 && (
                  <div className="mt-5 grid grid-cols-1 gap-3">
                    {[
                      {
                        id: 'hydration' as const,
                        en: 'Deep Hydration & Barrier Repair',
                        ar: 'ترطيب عميق وتقوية الحاجز الوقائي',
                      },
                      {
                        id: 'acne' as const,
                        en: 'Targeted Repair & Soothing',
                        ar: 'علاج مكثف وتهدئة سريعة',
                      },
                      {
                        id: 'protection' as const,
                        en: 'Daily Prevention & Vitality',
                        ar: 'وقاية يومية وحيوية مستمرة',
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setConcern(opt.id);
                          setStep(2);
                        }}
                        className={`rounded-2xl border p-4 text-start text-sm font-bold transition-all ${
                          concern === opt.id
                            ? 'border-[#1F473D] bg-[#EEF4F1] text-[#1F473D]'
                            : 'border-[#527A6B]/15 text-[#1F473D] hover:border-[#527A6B]'
                        }`}
                      >
                        {lang === 'ar' ? opt.ar : opt.en}
                      </button>
                    ))}
                  </div>
                )}

                {step === 2 && (
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      {
                        id: 'under600' as const,
                        en: 'Smart Value (Under 650 EGP)',
                        ar: 'خيارات اقتصادية (أقل من ٦٥٠ ج.م)',
                      },
                      {
                        id: 'all' as const,
                        en: 'All Clinical & Luxury Formulas',
                        ar: 'جميع التركيبات الطبية والفاخرة',
                      },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setBudget(opt.id);
                          setStep(3);
                        }}
                        className="rounded-2xl border border-[#527A6B]/20 bg-[#EEF4F1]/60 p-5 text-start text-sm font-bold text-[#1F473D] hover:border-[#1F473D] hover:bg-[#EEF4F1]"
                      >
                        {lang === 'ar' ? opt.ar : opt.en}
                      </button>
                    ))}
                  </div>
                )}

                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#6B7C76] hover:text-[#1F473D]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                    <span>{lang === 'ar' ? 'رجوع' : 'Back'}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-extrabold text-[#1F473D]">
                      {lang === 'ar'
                        ? 'ترشيحات الصيدلي الخاصة بك'
                        : 'Your Personalized Pharmacy Match'}
                    </h3>
                    <p className="text-xs text-[#6B7C76]">
                      {lang === 'ar'
                        ? 'مختارة بناءً على إجاباتك'
                        : 'Curated from clinical formulas matching your goals'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="rounded-xl bg-[#EEF4F1] px-3.5 py-2 text-xs font-bold text-[#1F473D]"
                  >
                    {lang === 'ar' ? 'إعادة الاختبار' : 'Retake Quiz'}
                  </button>
                </div>

                <div
                  onClick={() => setIsQuizOpen(false)}
                  className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
                >
                  {recommendations.map((prod, idx) => (
                    <ProductCard key={prod.id} product={prod} index={idx} />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const AccountModal: React.FC = () => {
  const {
    lang,
    isAccountOpen,
    setIsAccountOpen,
    user,
    signInDemo,
    signOutDemo,
    orders,
    wishlistIds,
    navigateWishlist,
  } = useStore();

  return (
    <AnimatePresence>
      {isAccountOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAccountOpen(false)}
            className="absolute inset-0 bg-[#1F473D]/40 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            className="relative w-full max-w-md rounded-[28px] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#1F473D]">
                {lang === 'ar' ? 'حسابي في صيدلية ضفدع' : 'Dofdaa Pharmacy Account'}
              </h2>
              <button
                type="button"
                onClick={() => setIsAccountOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EEF4F1] text-[#1F473D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {user.signedIn ? (
              <div className="mt-5 space-y-5">
                <div className="flex items-center gap-3.5 rounded-2xl bg-[#EEF4F1] p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1F473D] text-base font-extrabold text-white">
                    {user.avatarInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-extrabold text-[#1F473D]">{user.name}</p>
                    <p className="truncate text-xs text-[#6B7C76]">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={signOutDemo}
                    aria-label="Sign out"
                    className="rounded-xl p-2 text-[#6B7C76] hover:bg-white hover:text-[#1F473D]"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsAccountOpen(false);
                    navigateWishlist();
                  }}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#527A6B]/15 p-4 text-sm font-bold text-[#1F473D] hover:bg-[#EEF4F1]/60"
                >
                  <span className="flex items-center gap-2.5">
                    <Heart className="h-4 w-4 text-[#E8B86D]" />
                    <span>{lang === 'ar' ? 'قائمة المفضلة' : 'Saved Wishlist'}</span>
                  </span>
                  <span className="rounded-xl bg-[#EEF4F1] px-2.5 py-0.5 text-xs tabular-nums">
                    {wishlistIds.length}
                  </span>
                </button>

                <div>
                  <h3 className="text-xs font-extrabold text-[#6B7C76]">
                    {lang === 'ar' ? 'الطلبات الأخيرة' : 'Recent Orders'}
                  </h3>
                  <div className="mt-2.5 max-h-48 space-y-2.5 overflow-y-auto">
                    {orders.map((ord) => (
                      <div
                        key={ord.orderNumber}
                        className="flex items-center justify-between rounded-2xl border border-[#EEF4F1] p-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <Package className="h-4 w-4 text-[#527A6B]" />
                          <div>
                            <p className="font-bold text-[#1F473D] tabular-nums">
                              #{ord.orderNumber}
                            </p>
                            <p className="text-[#6B7C76]">{ord.date}</p>
                          </div>
                        </div>
                        <span className="font-extrabold text-[#1F473D] tabular-nums">
                          {ord.total} {lang === 'ar' ? 'ج.م' : 'EGP'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF4F1] text-[#1F473D]">
                  <User className="h-6 w-6" />
                </div>
                <p className="mt-4 text-sm text-[#6B7C76]">
                  {lang === 'ar'
                    ? 'سجل الدخول لمتابعة طلباتك وحفظ منتجاتك المفضلة.'
                    : 'Sign in to track chilled pharmacy deliveries and saved routines.'}
                </p>
                <button
                  type="button"
                  onClick={signInDemo}
                  className="mt-5 w-full rounded-2xl bg-[#1F473D] py-3.5 text-sm font-bold text-white"
                >
                  {lang === 'ar' ? 'متابعة بحساب جوجل' : 'Continue with Google'}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const WishlistView: React.FC = () => {
  const { products } = useCatalog();
  const { lang, wishlistIds, navigateHome, navigateCategory } = useStore();
  const savedProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [wishlistIds, products]
  );

  return (
    <div className="mx-auto min-h-[70vh] max-w-[1320px] px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={navigateHome}
            className="text-xs font-bold text-[#527A6B] hover:underline"
          >
            {lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
          </button>
          <h1 className="mt-1 text-3xl font-extrabold text-[#1F473D]">
            {lang === 'ar' ? 'المنتجات المحفوظة' : 'Your Saved Wishlist'}
          </h1>
        </div>
      </div>

      {savedProducts.length === 0 ? (
        <div className="rounded-[28px] border border-[#527A6B]/10 bg-white p-12 text-center">
          <EmptyIllustration type="search" />
          <h2 className="mt-5 text-lg font-extrabold text-[#1F473D]">
            {lang === 'ar' ? 'لا توجد منتجات محفوظة بعد' : 'No saved products yet'}
          </h2>
          <button
            type="button"
            onClick={() => navigateCategory('skin-care')}
            className="mt-5 rounded-2xl bg-[#1F473D] px-6 py-3 text-sm font-bold text-white"
          >
            {lang === 'ar' ? 'استكشف المنتجات' : 'Browse Pharmacy'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
          {savedProducts.map((p, idx) => (
            <ProductCard key={p.id} product={p} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
};

export const SearchResultsView: React.FC = () => {
  const { products } = useCatalog();
  const { lang, searchQuery, navigateHome } = useStore();

  const matches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products.slice(0, 12);
    return products.filter(
      (p) =>
        p.name.en.toLowerCase().includes(q) ||
        p.name.ar.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.shortNote.en.toLowerCase().includes(q) ||
        p.shortNote.ar.toLowerCase().includes(q)
    );
  }, [searchQuery, products]);

  return (
    <div className="mx-auto min-h-[70vh] max-w-[1320px] px-4 py-10 sm:px-6">
      <button
        type="button"
        onClick={navigateHome}
        className="text-xs font-bold text-[#527A6B] hover:underline"
      >
        {lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
      </button>
      <h1 className="mt-2 text-2xl font-extrabold text-[#1F473D] sm:text-3xl">
        {lang === 'ar'
          ? `نتائج البحث عن "${searchQuery}" (${matches.length})`
          : `Search Results for "${searchQuery}" (${matches.length})`}
      </h1>

      {matches.length === 0 ? (
        <div className="mt-8 rounded-[28px] border border-[#527A6B]/10 bg-white p-12 text-center">
          <EmptyIllustration type="search" />
          <h2 className="mt-4 text-lg font-extrabold text-[#1F473D]">
            {lang === 'ar' ? 'لم نعثر على نتائج مطابقة' : 'No matching items found'}
          </h2>
          <p className="mt-1 text-sm text-[#6B7C76]">
            {lang === 'ar'
              ? 'جرّب البحث باسم المنتج أو العلامة التجارية.'
              : 'Try searching by product name or brand.'}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
          {matches.map((p, idx) => (
            <ProductCard key={p.id} product={p} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
};
