import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronRight,
  Globe,
  Heart,
  LayoutGrid,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { PRODUCTS } from '../data/products';
import { ANNOUNCEMENTS } from '../data/storeContent';
import { useStore } from '../context/StoreContext';
import { ShimmerImage } from './MotionPrimitives';

export const Header: React.FC = () => {
  const {
    lang,
    toggleLang,
    t,
    navigateHome,
    navigateCategory,
    navigateProduct,
    navigateWishlist,
    navigateSearch,
    searchQuery,
    setSearchQuery,
    cartCount,
    wishlistIds,
    setIsCartOpen,
    setIsAccountOpen,
    cartIconRef,
    cartBounceKey,
    user,
  } = useStore();

  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [hoveredCatId, setHoveredCatId] = useState<string>(CATEGORIES[0].id);
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  const megaMenuTimeoutRef = useRef<number | null>(null);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);

  const cyclingPlaceholders = useMemo(
    () => [
      { en: 'Search Hyalu B5 Serum...', ar: 'ابحث عن سيروم هيالو B5...' },
      { en: 'Search Invisible SPF 50+...', ar: 'ابحث عن واقي شمس SPF 50+...' },
      { en: 'Search Marine Collagen...', ar: 'ابحث عن الكولاجين البحري...' },
      { en: 'Search Mustela Baby Lotion...', ar: 'ابحث عن لوشن موستيلا للطفل...' },
      { en: 'Search Sonic Toothbrush...', ar: 'ابحث عن فرشاة الأسنان الكهربائية...' },
    ],
    []
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % cyclingPlaceholders.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [cyclingPlaceholders.length]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const liveSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return PRODUCTS.filter(
      (p) =>
        p.name.en.toLowerCase().includes(q) ||
        p.name.ar.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.shortNote.en.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery]);

  const activeMegaCategory = useMemo(
    () => CATEGORIES.find((c) => c.id === hoveredCatId) || CATEGORIES[0],
    [hoveredCatId]
  );

  const openMegaMenu = () => {
    if (megaMenuTimeoutRef.current) window.clearTimeout(megaMenuTimeoutRef.current);
    setMegaMenuOpen(true);
  };

  const closeMegaMenu = () => {
    megaMenuTimeoutRef.current = window.setTimeout(() => {
      setMegaMenuOpen(false);
    }, 180);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchFocused(false);
      setMobileSearchOpen(false);
      navigateSearch(searchQuery.trim());
    }
  };

  return (
    <div className="sticky top-0 z-50">
      {/* 1. Slim Animated Announcement Bar */}
      <div className="hidden h-8 overflow-hidden bg-[#1F473D] text-white sm:flex items-center justify-center px-4">
        <AnimatePresence mode="wait">
          <motion.p
            key={announcementIdx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="text-center text-xs font-medium tracking-wide text-[#EEF4F1] truncate"
          >
            {t(ANNOUNCEMENTS[announcementIdx])}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* 2. Sticky Glass Header that shrinks on scroll */}
      <header
        className={`relative border-b border-[#527A6B]/10 bg-white/85 backdrop-blur-md transition-all duration-200 ${
          scrolled ? 'py-2 shadow-[0_8px_30px_rgba(31,71,61,0.06)]' : 'py-3.5'
        }`}
      >
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:gap-6">
          {/* Logo */}
          <button
            type="button"
            onClick={navigateHome}
            className="group flex shrink-0 items-center gap-2.5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#527A6B] rounded-xl"
          >
            <img
              src="/dofdaa-navbar-logo.png"
              alt={lang === 'ar' ? 'صيدلية ضفدع' : 'Dofdaa Pharmacy'}
              className="h-20 w-20 shrink-0 object-contain rounded-xl sm:h-24 sm:w-24"
            />
            <span className="text-lg font-extrabold tracking-tight text-[#1F473D] whitespace-nowrap">
              {lang === 'ar' ? 'صيدلية ضفدع' : 'Dofdaa Pharmacy'}
            </span>
          </button>

          {/* Desktop Mega Menu Trigger */}
          <div
            className="relative hidden lg:block"
            onMouseEnter={openMegaMenu}
            onMouseLeave={closeMegaMenu}
          >
            <button
              type="button"
              onClick={() => setMegaMenuOpen((o) => !o)}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                megaMenuOpen
                  ? 'bg-[#1F473D] text-white'
                  : 'bg-[#EEF4F1] text-[#1F473D] hover:bg-[#E1ECE7]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
              <span>{lang === 'ar' ? 'كل الأقسام' : 'All Categories'}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  megaMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {/* Desktop Search Bar with animated cycling placeholder */}
          <div ref={searchWrapRef} className="relative hidden flex-1 max-w-xl md:block">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7C76]" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                aria-label={lang === 'ar' ? 'ابحث في الصيدلية' : 'Search pharmacy catalog'}
                className="w-full rounded-full border border-[#527A6B]/15 bg-[#EEF4F1]/80 py-2.5 ps-11 pe-10 text-sm text-[#1F473D] placeholder:text-transparent transition-all focus:border-[#527A6B] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#527A6B]/10"
                placeholder={t(cyclingPlaceholders[placeholderIdx])}
              />
              {!searchQuery && (
                <div className="pointer-events-none absolute inset-y-0 start-11 end-10 flex items-center overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={placeholderIdx}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="truncate text-sm text-[#6B7C76]"
                    >
                      {t(cyclingPlaceholders[placeholderIdx])}
                    </motion.span>
                  </AnimatePresence>
                </div>
              )}
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#6B7C76] hover:bg-[#EEF4F1] hover:text-[#1F473D]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>

            {/* Live Search Dropdown */}
            <AnimatePresence>
              {searchFocused && searchQuery.trim().length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.18 }}
                  className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-[22px] border border-[#527A6B]/15 bg-white p-2 shadow-2xl"
                >
                  {liveSearchResults.length === 0 ? (
                    <div className="p-4 text-center text-sm text-[#6B7C76]">
                      {lang === 'ar'
                        ? 'لم نجد منتجات مطابقة — جرب البحث باسم البراند'
                        : 'No matching products found — try searching by brand'}
                    </div>
                  ) : (
                    <div className="divide-y divide-[#EEF4F1]">
                      {liveSearchResults.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            navigateProduct(item.id);
                          }}
                          className="flex w-full items-center gap-3 rounded-xl p-2 text-start transition-colors hover:bg-[#EEF4F1]/70"
                        >
                          <ShimmerImage
                            src={item.image}
                            alt={t(item.name)}
                            containerClassName="h-11 w-11 shrink-0 rounded-xl"
                            className="h-full w-full object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold text-[#6B7C76]">
                              {item.brand}
                            </p>
                            <p className="truncate text-sm font-semibold text-[#1F473D]">
                              {t(item.name)}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-bold text-[#1F473D] tabular-nums">
                            {item.price} {lang === 'ar' ? 'ج.م' : 'EGP'}
                          </span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={handleSearchSubmit}
                        className="mt-1 flex w-full items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-bold text-[#527A6B] hover:bg-[#EEF4F1]"
                      >
                        <span>
                          {lang === 'ar'
                            ? `عرض جميع النتائج لـ "${searchQuery}"`
                            : `View all results for "${searchQuery}"`}
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Utility Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Mobile Search Toggle */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((s) => !s)}
              aria-label={lang === 'ar' ? 'بحث' : 'Search'}
              className="flex h-10 w-10 items-center justify-center rounded-2xl text-[#1F473D] hover:bg-[#EEF4F1] md:hidden"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Language Toggle */}
            <button
              type="button"
              onClick={toggleLang}
              className="flex h-10 items-center gap-1.5 rounded-2xl border border-[#527A6B]/15 bg-white px-3 text-xs font-bold text-[#1F473D] whitespace-nowrap transition-colors hover:bg-[#EEF4F1]"
            >
              <Globe className="h-3.5 w-3.5 text-[#527A6B]" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            {/* Wishlist */}
            <button
              type="button"
              onClick={navigateWishlist}
              aria-label={lang === 'ar' ? 'المفضلة' : 'Wishlist'}
              className="relative hidden h-10 w-10 items-center justify-center rounded-2xl text-[#1F473D] transition-colors hover:bg-[#EEF4F1] sm:flex"
            >
              <Heart className="h-5 w-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E8B86D] px-1 text-[10px] font-bold text-[#1F473D] tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            {/* Cart Button with Bouncing Badge */}
            <motion.button
              ref={cartIconRef}
              key={cartBounceKey}
              animate={cartBounceKey > 0 ? { scale: [1, 1.18, 0.94, 1] } : {}}
              transition={{ duration: 0.35 }}
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={lang === 'ar' ? 'سلة التسوق' : 'Shopping Bag'}
              className="relative hidden h-10 items-center gap-2 rounded-2xl bg-[#1F473D] px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#527A6B] sm:flex"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden lg:inline whitespace-nowrap">
                {lang === 'ar' ? 'السلة' : 'Bag'}
              </span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E8B86D] px-1.5 text-[11px] font-extrabold text-[#1F473D] tabular-nums">
                {cartCount}
              </span>
            </motion.button>

            {/* User Avatar */}
            <button
              type="button"
              onClick={() => setIsAccountOpen(true)}
              aria-label={lang === 'ar' ? 'حسابي' : 'Account'}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#527A6B]/20 bg-[#EEF4F1] text-xs font-bold text-[#1F473D] transition-transform hover:scale-105"
            >
              {user.signedIn ? user.avatarInitials : <User className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search Row */}
        <AnimatePresence>
          {mobileSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-[#EEF4F1] px-4 py-2.5 md:hidden"
            >
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7C76]" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(cyclingPlaceholders[placeholderIdx])}
                  className="w-full rounded-full border border-[#527A6B]/20 bg-[#EEF4F1] py-2 ps-10 pe-4 text-sm text-[#1F473D] focus:bg-white focus:outline-none"
                />
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop Mega Menu Dropdown */}
        <AnimatePresence>
          {megaMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onMouseEnter={openMegaMenu}
              onMouseLeave={closeMegaMenu}
              className="absolute inset-x-0 top-full z-40 hidden border-b border-[#527A6B]/15 bg-white/95 shadow-2xl backdrop-blur-xl lg:block"
            >
              <div className="mx-auto grid max-w-[1320px] grid-cols-12 gap-6 px-6 py-6">
                {/* Left Column: All 11 Main Categories */}
                <div className="col-span-4 grid grid-cols-1 gap-1 border-e border-[#EEF4F1] pe-4">
                  {CATEGORIES.map((cat) => {
                    const active = cat.id === activeMegaCategory.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onMouseEnter={() => setHoveredCatId(cat.id)}
                        onClick={() => {
                          setMegaMenuOpen(false);
                          navigateCategory(cat.id);
                        }}
                        className={`flex items-center justify-between rounded-xl px-3.5 py-2 text-start text-sm font-semibold transition-colors ${
                          active
                            ? 'bg-[#EEF4F1] text-[#1F473D]'
                            : 'text-[#6B7C76] hover:bg-[#EEF4F1]/50 hover:text-[#1F473D]'
                        }`}
                      >
                        <span className="truncate">{t(cat.name)}</span>
                        <ChevronRight className="h-4 w-4 shrink-0 opacity-60 rtl:rotate-180" />
                      </button>
                    );
                  })}
                </div>

                {/* Middle Column: Sub-categories */}
                <div className="col-span-5 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#527A6B]">
                      {lang === 'ar' ? 'الأقسام الفرعية' : 'Sub-categories'}
                    </p>
                    <h3 className="mt-1 text-xl font-extrabold text-[#1F473D]">
                      {t(activeMegaCategory.name)}
                    </h3>
                    <p className="mt-1 text-sm text-[#6B7C76]">
                      {t(activeMegaCategory.description)}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-2">
                      {activeMegaCategory.subCategories.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            setMegaMenuOpen(false);
                            navigateCategory(activeMegaCategory.id, sub.id);
                          }}
                          className="rounded-xl px-3 py-2 text-start text-sm font-medium text-[#1F473D] transition-colors hover:bg-[#EEF4F1] hover:text-[#527A6B]"
                        >
                          {t(sub.name)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setMegaMenuOpen(false);
                      navigateCategory(activeMegaCategory.id);
                    }}
                    className="mt-6 inline-flex w-fit items-center gap-2 rounded-2xl bg-[#1F473D] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#527A6B]"
                  >
                    <span>
                      {lang === 'ar'
                        ? `تصفح كل ${activeMegaCategory.name.ar}`
                        : `Shop All ${activeMegaCategory.name.en}`}
                    </span>
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>

                {/* Right Column: Featured Visual Card */}
                <div className="col-span-3">
                  <div
                    onClick={() => {
                      setMegaMenuOpen(false);
                      navigateCategory(activeMegaCategory.id);
                    }}
                    className="group relative h-full min-h-[260px] cursor-pointer overflow-hidden rounded-[22px]"
                  >
                    <ShimmerImage
                      src={activeMegaCategory.coverImage}
                      alt={t(activeMegaCategory.name)}
                      containerClassName="h-full w-full"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F473D]/85 via-[#1F473D]/20 to-transparent" />
                    <div className="absolute inset-x-4 bottom-4 text-white">
                      <p className="text-xs font-semibold text-[#E8B86D]">
                        {lang === 'ar' ? 'اختيار الصيدلي' : 'Pharmacist Pick'}
                      </p>
                      <p className="mt-0.5 text-base font-bold">
                        {t(activeMegaCategory.name)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
};
