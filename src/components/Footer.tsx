import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Heart,
  Home,
  LayoutGrid,
  Mail,
  MessageCircle,
  Phone,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { lang, t, navigateHome, navigateCategory, setIsQuizOpen, showToast } =
    useStore();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast(
      lang === 'ar'
        ? 'تم اشتراكك بنجاح في نشرة صيدلية ضفدع الطبية'
        : 'Subscribed to Dofdaa Pharmacy clinical wellness updates'
    );
    setEmail('');
  };

  return (
    <footer className="bg-[#1F473D] pt-14 pb-24 text-[#EEF4F1] md:pb-12">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 border-b border-white/15 pb-12 md:grid-cols-12">
          {/* Brand & Newsletter */}
          <div className="md:col-span-4">
            <button
              type="button"
              onClick={navigateHome}
              className="flex items-center gap-2.5 text-start"
            >
              <img
                src="/dofdaa-navbar-logo.png"
                alt={lang === 'ar' ? 'صيدلية ضفدع' : 'Dofdaa Pharmacy'}
                className="h-11 w-11 shrink-0 object-contain"
              />
              <span className="text-xl font-extrabold text-white">
                {lang === 'ar' ? 'صيدلية ضفدع' : 'Dofdaa Pharmacy'}
              </span>
            </button>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#EEF4F1]/80">
              {lang === 'ar'
                ? 'صيدلية عصرية مرخصة تجمع بين التركيبات الجلدية الموثوقة والمكملات النقية ورعاية الأم والطفل بتوصيل مبرد خلال ساعتين.'
                : 'Licensed modern clinical pharmacy uniting dermatologist-grade skincare, bioavailable supplements, and pediatric care with 2-hour chilled delivery.'}
            </p>

            <form onSubmit={handleSubscribe} className="mt-6 flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  lang === 'ar' ? 'بريدك الإلكتروني للعروض' : 'Email for exclusive offers'
                }
                className="min-w-0 flex-1 rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/60 focus:border-[#E8B86D] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-2xl bg-[#E8B86D] px-5 py-2.5 text-xs font-extrabold text-[#1F473D] transition-colors hover:bg-white whitespace-nowrap"
              >
                {lang === 'ar' ? 'اشترك' : 'Join'}
              </button>
            </form>
          </div>

          {/* Categories */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-extrabold text-white">
              {lang === 'ar' ? 'أقسام الصيدلية' : 'Departments'}
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 text-xs text-[#EEF4F1]/80 sm:grid-cols-1">
              {CATEGORIES.slice(0, 7).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => navigateCategory(cat.id)}
                    className="transition-colors hover:text-[#E8B86D]"
                  >
                    {t(cat.name)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2">
            <h3 className="text-sm font-extrabold text-white">
              {lang === 'ar' ? 'روابط سريعة' : 'Customer Care'}
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#EEF4F1]/80">
              <li>
                <button
                  type="button"
                  onClick={() => setIsQuizOpen(true)}
                  className="hover:text-[#E8B86D]"
                >
                  {lang === 'ar' ? 'اكتشف منتجك المثالي' : 'Product Finder Quiz'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateCategory('medicines-otc')}
                  className="hover:text-[#E8B86D]"
                >
                  {lang === 'ar' ? 'أدوية بدون روشتة' : 'OTC Pharmacist Guide'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateCategory('medical-devices')}
                  className="hover:text-[#E8B86D]"
                >
                  {lang === 'ar' ? 'الأجهزة الطبية المعتمدة' : 'Home Medical Devices'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      lang === 'ar'
                        ? 'الخط الساخن الصيدلي: 19842'
                        : 'Pharmacy Hotline: 19842'
                    )
                  }
                  className="hover:text-[#E8B86D]"
                >
                  {lang === 'ar' ? 'سياسة الاستبدال والشحن' : 'Shipping & Returns'}
                </button>
              </li>
            </ul>
          </div>

          {/* Contact, WhatsApp & App Download */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-extrabold text-white">
              {lang === 'ar' ? 'تواصل مع صيدلي' : 'Pharmacist Support'}
            </h3>
            <div className="mt-4 space-y-3 text-xs text-[#EEF4F1]/85">
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#E8B86D]" />
                <span className="tabular-nums">19842 (24/7 Hotline)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#E8B86D]" />
                <span>care@dofdaa-pharmacy.eg</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  showToast(
                    lang === 'ar'
                      ? 'تم نسخ رقم واتساب الصيدلي: +20 100 555 1984'
                      : 'Pharmacist WhatsApp: +20 100 555 1984'
                  )
                }
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#527A6B] px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-[#E8B86D] hover:text-[#1F473D]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>
                  {lang === 'ar' ? 'استشارة واتساب فورية' : 'WhatsApp Pharmacist Chat'}
                </span>
              </button>
            </div>

            {/* App Store Badges */}
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() =>
                  showToast(
                    lang === 'ar' ? 'تطبيق iOS متاح قريباً' : 'Dofdaa Pharmacy iOS App'
                  )
                }
                className="flex-1 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-start transition-colors hover:bg-white/20"
              >
                <span className="block text-[9px] text-white/70">Download on</span>
                <span className="text-xs font-bold text-white">App Store</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  showToast(
                    lang === 'ar'
                      ? 'تطبيق أندرويد متاح قريباً'
                      : 'Dofdaa Pharmacy Android App'
                  )
                }
                className="flex-1 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-start transition-colors hover:bg-white/20"
              >
                <span className="block text-[9px] text-white/70">Get it on</span>
                <span className="text-xs font-bold text-white">Google Play</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#EEF4F1]/65">
          <p>
            © 2026 {lang === 'ar' ? 'صيدلية ضفدع' : 'Dofdaa Pharmacy'}.{' '}
            {lang === 'ar' ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
          </p>
          <p>
            {lang === 'ar'
              ? 'مرخصة من هيئة الدواء المصرية · أسعار شاملة الضريبة'
              : 'EDA Licensed Pharmacy · All prices in EGP'}
          </p>
        </div>
      </div>
    </footer>
  );
};

export const MobileBottomNav: React.FC = () => {
  const {
    lang,
    view,
    navigateHome,
    navigateCategory,
    navigateWishlist,
    setIsQuizOpen,
    setIsCartOpen,
    cartCount,
    mobileCartIconRef,
  } = useStore();

  const items = [
    {
      id: 'home',
      label: lang === 'ar' ? 'الرئيسية' : 'Home',
      icon: Home,
      active: view === 'home',
      onClick: navigateHome,
    },
    {
      id: 'categories',
      label: lang === 'ar' ? 'الأقسام' : 'Categories',
      icon: LayoutGrid,
      active: view === 'category',
      onClick: () => navigateCategory(null),
    },
    {
      id: 'quiz',
      label: lang === 'ar' ? 'المرشد' : 'Finder',
      icon: Sparkles,
      active: false,
      onClick: () => setIsQuizOpen(true),
    },
    {
      id: 'wishlist',
      label: lang === 'ar' ? 'المفضلة' : 'Saved',
      icon: Heart,
      active: view === 'wishlist',
      onClick: navigateWishlist,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#527A6B]/15 bg-white/95 px-2 py-1.5 backdrop-blur-lg md:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="relative flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1 text-[11px] font-bold"
            >
              {item.active && (
                <motion.span
                  layoutId="mobileNavIndicator"
                  className="absolute inset-0 rounded-2xl bg-[#EEF4F1]"
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                />
              )}
              <Icon
                className={`relative z-10 h-5 w-5 ${
                  item.active ? 'text-[#1F473D]' : 'text-[#6B7C76]'
                }`}
              />
              <span
                className={`relative z-10 ${
                  item.active ? 'text-[#1F473D]' : 'text-[#6B7C76]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}

        <button
          ref={mobileCartIconRef}
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1 text-[11px] font-bold text-[#1F473D]"
        >
          <div className="relative">
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -end-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E8B86D] px-1 text-[10px] font-extrabold text-[#1F473D] tabular-nums">
                {cartCount}
              </span>
            )}
          </div>
          <span>{lang === 'ar' ? 'السلة' : 'Bag'}</span>
        </button>
      </div>
    </nav>
  );
};
