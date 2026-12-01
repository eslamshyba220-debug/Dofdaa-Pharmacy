import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  AppView,
  CartItem,
  Language,
  LocalizedText,
  OrderReceipt,
  Product,
} from '../types/pharmacy';
import { useCatalog } from '../lib/catalog';
import { createOrder, readCustomerOrders } from '../lib/adminData';
import { requireSupabase, supabase } from '../lib/supabase';

export interface FlyingParticle {
  id: string;
  image: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface UserProfile {
  signedIn: boolean;
  name: string;
  email: string;
  avatarInitials: string;
}

interface StoreContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (text: LocalizedText) => string;

  view: AppView;
  selectedCategoryId: string | null;
  selectedSubCategoryId: string | null;
  selectedConcernId: string | null;
  selectedProductId: string | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  navigateHome: () => void;
  navigateCategory: (
    categoryId: string | null,
    subCategoryId?: string | null,
    concernId?: string | null
  ) => void;
  navigateProduct: (productId: string) => void;
  navigateWishlist: () => void;
  navigateSearch: (query: string) => void;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  promoCode: string;
  setPromoCode: (code: string) => void;
  discountAmount: number;
  cartTotal: number;
  freeShippingThreshold: number;
  deliveryFee: number;
  addToCart: (
    product: Product,
    quantity?: number,
    variant?: string,
    sourceEl?: HTMLElement | null
  ) => void;
  updateCartQty: (productId: string, variant: string | undefined, delta: number) => void;
  removeFromCart: (productId: string, variant?: string) => void;
  clearCart: () => void;

  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isQuizOpen: boolean;
  setIsQuizOpen: (open: boolean) => void;
  isAccountOpen: boolean;
  setIsAccountOpen: (open: boolean) => void;

  cartIconRef: React.RefObject<HTMLButtonElement | null>;
  mobileCartIconRef: React.RefObject<HTMLButtonElement | null>;
  flyingParticles: FlyingParticle[];
  cartBounceKey: number;

  user: UserProfile;
  signInDemo: () => void;
  signOutDemo: () => void;
  orders: OrderReceipt[];
  placeOrder: (receipt: OrderReceipt) => Promise<void>;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { products, delivery } = useCatalog();
  const [lang, setLangState] = useState<Language>('en');
  const [view, setView] = useState<AppView>('home');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState<string | null>(null);
  const [selectedConcernId, setSelectedConcernId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('nabat_cart_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nabat_wishlist_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          Array.isArray(parsed) &&
          parsed.length === 2 &&
          parsed.includes('skin-2') &&
          parsed.includes('vit-4')
        ) {
          return [];
        }
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [promoCode, setPromoCode] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  const [flyingParticles, setFlyingParticles] = useState<FlyingParticle[]>([]);
  const [cartBounceKey, setCartBounceKey] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [user, setUser] = useState<UserProfile>({
    signedIn: false,
    name: 'Guest',
    email: '',
    avatarInitials: 'G',
  });
  const [orders, setOrders] = useState<OrderReceipt[]>([]);

  const cartIconRef = useRef<HTMLButtonElement | null>(null);
  const mobileCartIconRef = useRef<HTMLButtonElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem('nabat_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('nabat_wishlist_v1', JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  const t = useCallback(
    (text: LocalizedText) => (lang === 'ar' ? text.ar : text.en),
    [lang]
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  const scrollTopSmooth = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHome = useCallback(() => {
    setView('home');
    setSelectedCategoryId(null);
    setSelectedSubCategoryId(null);
    setSelectedConcernId(null);
    setSelectedProductId(null);
    scrollTopSmooth();
  }, []);

  const navigateCategory = useCallback(
    (
      categoryId: string | null,
      subCategoryId: string | null = null,
      concernId: string | null = null
    ) => {
      setView('category');
      setSelectedCategoryId(categoryId);
      setSelectedSubCategoryId(subCategoryId);
      setSelectedConcernId(concernId);
      setSelectedProductId(null);
      scrollTopSmooth();
    },
    []
  );

  const navigateProduct = useCallback((productId: string) => {
    setView('product');
    setSelectedProductId(productId);
    scrollTopSmooth();
  }, []);

  const navigateWishlist = useCallback(() => {
    setView('wishlist');
    scrollTopSmooth();
  }, []);

  const navigateSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setView('search');
    scrollTopSmooth();
  }, []);

  const triggerFlyAnimation = useCallback((image: string, sourceEl?: HTMLElement | null) => {
    const targetEl =
      window.innerWidth < 768 && mobileCartIconRef.current
        ? mobileCartIconRef.current
        : cartIconRef.current;

    if (!sourceEl || !targetEl) {
      setCartBounceKey((k) => k + 1);
      return;
    }

    const srcRect = sourceEl.getBoundingClientRect();
    const tgtRect = targetEl.getBoundingClientRect();

    const particleId = `fly-${Date.now()}-${Math.random()}`;
    const particle: FlyingParticle = {
      id: particleId,
      image,
      startX: srcRect.left + srcRect.width / 2,
      startY: srcRect.top + srcRect.height / 2,
      endX: tgtRect.left + tgtRect.width / 2,
      endY: tgtRect.top + tgtRect.height / 2,
    };

    setFlyingParticles((prev) => [...prev, particle]);

    window.setTimeout(() => {
      setCartBounceKey((k) => k + 1);
    }, 520);

    window.setTimeout(() => {
      setFlyingParticles((prev) => prev.filter((p) => p.id !== particleId));
    }, 680);
  }, []);

  const addToCart = useCallback(
    (
      product: Product,
      quantity = 1,
      variant?: string,
      sourceEl?: HTMLElement | null
    ) => {
      if (!product.inStock) return;
      const resolvedVariant = variant ?? product.variants?.[0] ?? product.size;

      setCart((prev) => {
        const existingIdx = prev.findIndex(
          (item) =>
            item.product.id === product.id &&
            item.selectedVariant === resolvedVariant
        );
        if (existingIdx > -1) {
          const updated = [...prev];
          updated[existingIdx] = {
            ...updated[existingIdx],
            quantity: updated[existingIdx].quantity + quantity,
          };
          return updated;
        }
        return [...prev, { product, quantity, selectedVariant: resolvedVariant }];
      });

      triggerFlyAnimation(product.image, sourceEl);
      showToast(
        lang === 'ar'
          ? `تمت إضافة "${product.name.ar}" إلى السلة`
          : `Added "${product.name.en}" to bag`
      );
    },
    [lang, showToast, triggerFlyAnimation]
  );

  const updateCartQty = useCallback(
    (productId: string, variant: string | undefined, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.product.id === productId && item.selectedVariant === variant) {
              const nextQty = item.quantity + delta;
              return nextQty > 0 ? { ...item, quantity: nextQty } : null;
            }
            return item;
          })
          .filter(Boolean) as CartItem[]
      );
    },
    []
  );

  const removeFromCart = useCallback((productId: string, variant?: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(item.product.id === productId && item.selectedVariant === variant)
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const prod = products.find((p) => p.id === productId);
        if (prod) {
          showToast(
            exists
              ? lang === 'ar'
                ? 'تمت الإزالة من المفضلة'
                : 'Removed from wishlist'
              : lang === 'ar'
                ? 'تم الحفظ في المفضلة'
                : 'Saved to wishlist'
          );
        }
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [lang, showToast, products]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    if (user.signedIn) return Math.round(cartSubtotal * 0.15);
    return 0;
  }, [cartSubtotal, promoCode, user.signedIn]);

  const cartTotal = Math.max(0, cartSubtotal - discountAmount);
  const freeShippingThreshold = delivery.freeThreshold;
  const deliveryFee = delivery.deliveryFee;

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const syncUser = async (session: Session | null) => {
      if (!active) return;
      const account = session?.user;
      if (!account) {
        setUser({ signedIn: false, name: 'Guest', email: '', avatarInitials: 'G' });
        setOrders([]);
        return;
      }
      const name =
        String(account.user_metadata?.full_name || account.user_metadata?.name || '').trim();
      setUser({
        signedIn: true,
        name,
        email: account.email || '',
        avatarInitials: name
          ? name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
          : 'U',
      });
      try {
        const accountOrders = await readCustomerOrders(account.id);
        if (active) setOrders(accountOrders);
      } catch (error) {
        if (active) {
          showToast(error instanceof Error ? error.message : 'تعذر تحميل طلبات الحساب من قاعدة البيانات.');
        }
      }
    };
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => { void syncUser(session); }, 0);
    });
    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        return syncUser(data.session);
      })
      .catch((error: unknown) => {
        if (active) showToast(error instanceof Error ? error.message : 'تعذر التحقق من الحساب.');
      });
    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, [showToast]);

  const signInDemo = useCallback(async () => {
    if (!supabase) {
      showToast(
        lang === 'ar'
          ? 'فعّل إعدادات Supabase وGoogle OAuth أولًا'
          : 'Configure Supabase and Google OAuth first'
      );
      return;
    }
    const redirectTo =
      (import.meta.env.VITE_GOOGLE_REDIRECT_URL as string | undefined) ||
      window.location.origin;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });
    if (error) showToast(error.message);
  }, [lang, showToast]);

  const signOutDemo = useCallback(async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        showToast(error.message);
        return;
      }
    }
    setUser({
      signedIn: false,
      name: 'Guest',
      email: '',
      avatarInitials: 'G',
    });
    setOrders([]);
  }, [showToast]);

  const placeOrder = useCallback(async (receipt: OrderReceipt) => {
    const client = requireSupabase();
    const { data, error } = await client.auth.getUser();
    if (error) throw error;
    await createOrder(receipt, data.user?.id);
    setOrders((previous) => [receipt, ...previous]);
    setCart([]);
    setPromoCode('');
  }, []);

  const value: StoreContextValue = {
    lang,
    setLang,
    toggleLang,
    t,
    view,
    selectedCategoryId,
    selectedSubCategoryId,
    selectedConcernId,
    selectedProductId,
    searchQuery,
    setSearchQuery,
    navigateHome,
    navigateCategory,
    navigateProduct,
    navigateWishlist,
    navigateSearch,
    cart,
    cartCount,
    cartSubtotal,
    promoCode,
    setPromoCode,
    discountAmount,
    cartTotal,
    freeShippingThreshold,
    deliveryFee,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    wishlistIds,
    toggleWishlist,
    isWishlisted,
    isCartOpen,
    setIsCartOpen,
    isQuizOpen,
    setIsQuizOpen,
    isAccountOpen,
    setIsAccountOpen,
    cartIconRef,
    mobileCartIconRef,
    flyingParticles,
    cartBounceKey,
    user,
    signInDemo,
    signOutDemo,
    orders,
    placeOrder,
    toastMessage,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
};
