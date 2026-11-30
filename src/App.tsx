/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OffersCarousel } from './components/OffersCarousel';
import { CategoryBentoGrid } from './components/CategoryBentoGrid';
import { QuizBanner } from './components/QuizBanner';
import { ProductRails } from './components/ProductRails';
import { ConcernsAndBrands } from './components/ConcernsAndBrands';
import { TrustAndReviews } from './components/TrustAndReviews';
import { Footer, MobileBottomNav } from './components/Footer';
import { CategoryPage } from './components/CategoryPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { CartPage } from './components/CartPage';
import {
  AccountModal,
  QuizModal,
  SearchResultsView,
  WishlistView,
} from './components/QuizAndAccountModals';
import { FlyingCartOverlay } from './components/MotionPrimitives';
import { AdminDashboard } from './components/AdminDashboard';

const PharmacyAppShell: React.FC = () => {
  const { view, toastMessage } = useStore();

  return (
    <div className="min-h-screen bg-white text-[#1F473D]">
      <Header />

      <main>
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div
              key="view-home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <HeroSection />
              <OffersCarousel />
              <CategoryBentoGrid />
              <QuizBanner />
              <ProductRails />
              <ConcernsAndBrands />
              <TrustAndReviews />
            </motion.div>
          )}

          {view === 'category' && (
            <motion.div
              key="view-category"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <CategoryPage />
            </motion.div>
          )}

          {view === 'product' && (
            <motion.div
              key="view-product"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <ProductDetailPage />
            </motion.div>
          )}

          {view === 'wishlist' && (
            <motion.div
              key="view-wishlist"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <WishlistView />
            </motion.div>
          )}

          {view === 'search' && (
            <motion.div
              key="view-search"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <SearchResultsView />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
      <MobileBottomNav />

      {/* Overlays & Modals */}
      <FlyingCartOverlay />
      <QuizModal />
      <AccountModal />

      {/* Non-blocking Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-20 start-1/2 z-[90] -translate-x-1/2 rounded-2xl bg-[#1F473D] px-5 py-3 text-xs font-bold text-white shadow-2xl md:bottom-6 whitespace-nowrap"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const WelcomeOfferOverlay: React.FC = () => {
  const { lang, user, signInDemo } = useStore();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem('dofdaa_offer_dismissed_v1') === 'true'
  );

  useEffect(() => {
    if (user.signedIn || dismissed) return;
    const timer = window.setTimeout(() => setVisible(true), 500);
    return () => window.clearTimeout(timer);
  }, [dismissed, user.signedIn]);

  const dismiss = () => {
    sessionStorage.setItem('dofdaa_offer_dismissed_v1', 'true');
    setDismissed(true);
    setVisible(false);
  };

  const signIn = () => {
    signInDemo();
    localStorage.setItem('dofdaa_offer_dismissed_v1', 'true');
    setVisible(false);
  };

  if (!visible || user.signedIn) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[180] flex items-center justify-center bg-[#1F473D]/25 px-4 backdrop-blur-md"
      >
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.96 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ar' ? 'عرض تسجيل الدخول' : 'Sign-in offer'}
          className="relative flex w-full max-w-[860px] flex-col overflow-hidden rounded-[28px] border border-white/70 bg-white p-3 shadow-[0_24px_80px_rgba(31,71,61,0.25)] md:h-[520px] md:flex-row"
        >
          <button
            type="button"
            onClick={dismiss}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="absolute end-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-xl leading-none text-[#1F473D] shadow-md backdrop-blur transition-transform hover:scale-105"
          >
            ×
          </button>

          <div className="relative h-[38vh] max-h-[330px] min-h-[240px] shrink-0 overflow-hidden rounded-[22px] bg-[#EEF4F1] md:h-full md:max-h-none md:min-h-0 md:w-[47%]">
            <video
              src="/dofdaa-welcome-frog.mp4"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F473D]/95 via-[#1F473D]/75 to-transparent px-5 pb-5 pt-20 text-white md:px-7">
              <p className="text-xs font-extrabold tracking-[0.18em] text-[#E8B86D]">
                {lang === 'ar' ? 'عرض ترحيبي خاص' : 'WELCOME OFFER'}
              </p>
              <h2 className="mt-1 text-2xl font-black">
                {lang === 'ar' ? 'سجل الدخول واحصل على خصم 15%' : 'Sign in and get 15% off'}
              </h2>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-center px-3 pb-3 pt-5 text-center md:px-8 md:pb-5 md:pt-5">
            <p className="mx-auto max-w-xs text-sm leading-relaxed text-[#6B7C76]">
              {lang === 'ar'
                ? 'خصم 15% على إجمالي فاتورتك عند تسجيل الدخول، لأي منتج تختاره.'
                : 'Get 15% off your total invoice on any product after signing in.'}
            </p>

            <button
              type="button"
              onClick={signIn}
              className="mt-5 flex w-full items-center justify-center gap-3 rounded-2xl border border-[#1F473D]/12 bg-white px-4 py-3.5 text-sm font-extrabold text-[#1F473D] shadow-[0_8px_24px_rgba(31,71,61,0.10)] transition-all hover:-translate-y-0.5 hover:bg-[#EEF4F1]"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path fill="#4285F4" d="M21.35 12.2c0-.64-.06-1.26-.17-1.85H12v3.5h5.25a4.49 4.49 0 0 1-1.95 2.94v2.42h3.16c1.85-1.7 2.89-4.21 2.89-7.01Z"/>
                <path fill="#34A853" d="M12 21.75c2.64 0 4.85-.87 6.46-2.54l-3.16-2.42c-.87.59-1.99.94-3.3.94-2.55 0-4.71-1.72-5.48-4.04H3.26v2.5A9.75 9.75 0 0 0 12 21.75Z"/>
                <path fill="#FBBC05" d="M6.52 13.69A5.87 5.87 0 0 1 6.21 12c0-.59.11-1.16.31-1.69v-2.5H3.26A9.75 9.75 0 0 0 2.25 12c0 1.57.38 3.06 1.01 4.19l3.26-2.5Z"/>
                <path fill="#EA4335" d="M12 6.27c1.44 0 2.73.49 3.74 1.46l2.81-2.81A9.36 9.36 0 0 0 12 2.25a9.75 9.75 0 0 0-8.74 5.56l3.26 2.5C7.29 7.99 9.45 6.27 12 6.27Z"/>
              </svg>
              <span>{lang === 'ar' ? 'متابعة باستخدام Google' : 'Continue with Google'}</span>
            </button>

            <button
              type="button"
              onClick={dismiss}
              className="mt-3 text-xs font-bold text-[#6B7C76] underline-offset-4 hover:text-[#1F473D] hover:underline"
            >
              {lang === 'ar' ? 'ربما لاحقاً' : 'Maybe later'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default function App() {
  useEffect(() => {
    if (!localStorage.getItem('dofdaa_draft_cleanup_v1')) {
      const cleanupKey = (key: string) => {
        try {
          const value = JSON.parse(localStorage.getItem(key) || '[]');
          if (Array.isArray(value)) {
            if (value.some((item: { id?: string }) =>
              item?.id === 'skin-1' ||
              item?.id === 'skin-care' ||
              item?.id === 'NC-84920'
            )) {
              localStorage.removeItem(key);
            }
          }
        } catch {
          // Ignore malformed local data.
        }
      };
      cleanupKey('dofdaa_products_v1');
      cleanupKey('dofdaa_categories_v1');
      cleanupKey('dofdaa_orders_v1');
      cleanupKey('dofdaa_brands_v1');
      cleanupKey('dofdaa_hero_slides_v1');
      localStorage.removeItem('dofdaa_admin_account');
      localStorage.setItem('dofdaa_draft_cleanup_v1', 'true');
    }

    const today = new Date().toISOString().slice(0, 10);
    try {
      const saved = JSON.parse(localStorage.getItem('dofdaa_analytics_v1') || '{}');
      saved[today] = Number(saved[today] || 0) + 1;
      localStorage.setItem('dofdaa_analytics_v1', JSON.stringify(saved));
    } catch {
      localStorage.setItem('dofdaa_analytics_v1', JSON.stringify({ [today]: 1 }));
    }

    const preventContextMenu = (event: MouseEvent) => event.preventDefault();
    const preventDrag = (event: DragEvent) => event.preventDefault();
    const preventCopy = (event: ClipboardEvent) => event.preventDefault();
    document.addEventListener('contextmenu', preventContextMenu);
    document.addEventListener('dragstart', preventDrag);
    document.addEventListener('copy', preventCopy);
    return () => {
      document.removeEventListener('contextmenu', preventContextMenu);
      document.removeEventListener('dragstart', preventDrag);
      document.removeEventListener('copy', preventCopy);
    };
  }, []);

  if (window.location.pathname.replace(/\/$/, '') === '/admin') {
    return <AdminDashboard />;
  }
  if (window.location.pathname.replace(/\/$/, '') === '/cart') {
    return (
      <StoreProvider>
        <CartPage />
      </StoreProvider>
    );
  }

  const [showSplash, setShowSplash] = useState(
    () => sessionStorage.getItem('dofdaa_splash_seen') !== 'true'
  );
  const [splashProgress, setSplashProgress] = useState(1);

  useEffect(() => {
    if (!showSplash) return;
    const startedAt = window.performance.now();
    const duration = 2200;

    const progressTimer = window.setInterval(() => {
      const elapsed = window.performance.now() - startedAt;
      const nextProgress = Math.min(100, Math.max(1, Math.floor((elapsed / duration) * 100)));
      setSplashProgress(nextProgress);
    }, 20);
    const splashTimer = window.setTimeout(() => {
      sessionStorage.setItem('dofdaa_splash_seen', 'true');
      setShowSplash(false);
    }, duration);

    return () => {
      window.clearTimeout(splashTimer);
      window.clearInterval(progressTimer);
    };
  }, [showSplash]);

  return (
    <>
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.55 } }}
            className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-white"
            aria-label="Loading Dofdaa Pharmacy"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.62, y: 24 }}
              animate={{ opacity: 1, scale: [0.62, 1.08, 0.96, 1], y: 0 }}
              transition={{ duration: 1.1, times: [0, 0.55, 0.82, 1], ease: [0.16, 1, 0.3, 1] }}
              className="absolute flex w-[min(88vw,620px)] items-center justify-center"
            >
              <motion.img
                src="/dofdaa-guided-match.png"
                alt="Dofdaa Pharmacy"
                className="h-auto w-full max-h-[68vh] object-contain"
                animate={{
                  y: [0, -8, 0],
                  filter: [
                    'drop-shadow(0 0 0 rgba(31,71,61,0))',
                    'drop-shadow(0 0 18px rgba(82,122,107,0.32))',
                    'drop-shadow(0 0 0 rgba(31,71,61,0))',
                  ],
                }}
                transition={{ duration: 1.15, repeat: 0, ease: 'easeInOut' }}
              />
            </motion.div>

            <div className="absolute bottom-8 left-1/2 flex w-[min(78vw,360px)] -translate-x-1/2 flex-col items-center gap-2">
              <div className="h-1 w-full overflow-hidden rounded-full bg-[#1F473D]/10">
                <motion.div
                  className="h-full rounded-full bg-[#527A6B]"
                  animate={{ width: `${splashProgress}%` }}
                  transition={{ duration: 0.08, ease: 'linear' }}
                />
              </div>
              <span className="tabular-nums text-sm font-extrabold tracking-[0.18em] text-[#1F473D]">
                {String(splashProgress).padStart(3, '0')}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <StoreProvider>
        <PharmacyAppShell />
        {!showSplash && <WelcomeOfferOverlay />}
      </StoreProvider>
    </>
  );
}
