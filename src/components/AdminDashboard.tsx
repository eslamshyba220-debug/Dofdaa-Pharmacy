import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Box,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Printer,
  Search,
  Settings,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  Users,
  X,
  ImageIcon,
  BarChart3,
  Download,
  Phone,
  TrendingUp,
  CalendarDays,
  MessageSquare,
  CheckCircle2,
  CircleX,
} from 'lucide-react';
import { BrandItem, Category, HeroSlide, OrderReceipt, Product, ProductReview } from '../types/pharmacy';
import { mutateCatalog, readAdminCatalog, refreshPublicCatalog } from '../lib/catalog';
import { supabase } from '../lib/supabase';

type Tab =
  | 'overview'
  | 'orders'
  | 'crm'
  | 'reports'
  | 'products'
  | 'categories'
  | 'brands'
  | 'delivery'
  | 'hero'
  | 'comments'
  | 'settings';

const ORDER_KEY = 'dofdaa_orders_v1';
const PRODUCT_KEY = 'dofdaa_products_v1';
const CATEGORY_KEY = 'dofdaa_categories_v1';
const DELIVERY_KEY = 'dofdaa_delivery_v1';
const HERO_KEY = 'dofdaa_hero_slides_v1';
const BRAND_KEY = 'dofdaa_brands_v1';

const readOrders = (): OrderReceipt[] => {
  try {
    return JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
  } catch {
    return [];
  }
};

const statusLabel: Record<NonNullable<OrderReceipt['status']>, string> = {
  new: 'طلب جديد',
  confirmed: 'تم التأكيد',
  out_for_delivery: 'خرج للتوصيل',
  delivered: 'تم التسليم',
  cancelled: 'ملغي',
};

export const AdminDashboard: React.FC = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [tab, setTab] = useState<Tab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders] = useState<OrderReceipt[]>(readOrders);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [catalogReady, setCatalogReady] = useState(false);
  const [catalogBusy, setCatalogBusy] = useState(false);
  const [catalogError, setCatalogError] = useState('');
  const [catalogNotice, setCatalogNotice] = useState('');
  const [hasLocalCatalog, setHasLocalCatalog] = useState(() =>
    localStorage.getItem('dofdaa_catalog_imported_v1') !== 'true' &&
    [PRODUCT_KEY, CATEGORY_KEY].some((key) => localStorage.getItem(key))
  );
  const [delivery, setDelivery] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(DELIVERY_KEY) || 'null') || {
        deliveryFee: 45,
        freeThreshold: 750,
        zones: 'القاهرة والجيزة',
      };
    } catch {
      return { deliveryFee: 45, freeThreshold: 750, zones: 'القاهرة والجيزة' };
    }
  });
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [localHeroSlides, setLocalHeroSlides] = useState<HeroSlide[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(HERO_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [brands, setBrands] = useState<BrandItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(BRAND_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [editingHeroSlide, setEditingHeroSlide] = useState<HeroSlide | null>(null);
  const [orderSearch, setOrderSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');
  const [crmSearch, setCrmSearch] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [reviews, setReviews] = useState<ProductReview[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('dofdaa_reviews_v1') || '[]');
    } catch {
      return [];
    }
  });
  const [settings, setSettings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('dofdaa_settings_v1') || 'null') || {
        shopName: 'صيدلية ضفدع',
        phone: '',
        whatsapp: '',
        email: '',
        address: '',
        taxNumber: '',
        workingHours: 'يوميا من 9 صباحا حتى 12 ليلا',
        announcement: '',
      };
    } catch {
      return {
        shopName: 'صيدلية ضفدع',
        phone: '',
        whatsapp: '',
        email: '',
        address: '',
        taxNumber: '',
        workingHours: 'يوميا من 9 صباحا حتى 12 ليلا',
        announcement: '',
      };
    }
  });

  useEffect(() => {
    let active = true;
    fetch('/api/admin', { credentials: 'same-origin' })
      .then(async (response) => {
        const result = (await response.json()) as { authenticated?: boolean; error?: string };
        if (!response.ok) throw new Error(result.error || 'تعذر التحقق من جلسة الدخول.');
        if (active) setAuthenticated(result.authenticated === true);
      })
      .catch((error: unknown) => {
        if (active) {
          setLoginError(error instanceof Error ? error.message : 'تعذر الاتصال بخادم تسجيل الدخول.');
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const sync = () => setOrders(readOrders());
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const filteredOrders = useMemo(() => {
    const query = orderSearch.trim().toLowerCase();
    if (!query) return orders;
    return orders.filter((order) =>
      [order.orderNumber, order.customerName, order.phone, order.address]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [orders, orderSearch]);

  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        productCategoryFilter === 'all' ||
        product.categoryId === productCategoryFilter;
      const matchesQuery =
        !query ||
        [product.name.en, product.name.ar, product.brand, product.categoryId]
          .some((value) => value.toLowerCase().includes(query));
      return matchesCategory && matchesQuery;
    });
  }, [products, productSearch, productCategoryFilter]);

  const loginWithCredentials = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError('');
    setLoginSubmitting(true);
    try {
      const response = await fetch('/api/admin', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });
      const result = (await response.json()) as { authenticated?: boolean; error?: string };
      if (!response.ok) throw new Error(result.error || 'تعذر تسجيل الدخول.');
      setAuthenticated(result.authenticated === true);
      setLoginPassword('');
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'تعذر الاتصال بخادم تسجيل الدخول.');
    } finally {
      setLoginSubmitting(false);
    }
  };

  const logout = async () => {
    try {
      const response = await fetch('/api/admin', {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || 'تعذر تسجيل الخروج.');
      setAuthenticated(false);
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'تعذر الاتصال بخادم تسجيل الخروج.');
    }
  };

  const saveOrders = (next: OrderReceipt[]) => {
    setOrders(next);
    localStorage.setItem(ORDER_KEY, JSON.stringify(next));
  };

  const updateOrderStatus = (orderNumber: string, status: NonNullable<OrderReceipt['status']>) => {
    saveOrders(orders.map((order) => (order.orderNumber === orderNumber ? { ...order, status } : order)));
  };

  const deleteOrder = (orderNumber: string) => {
    if (!window.confirm('هل تريد حذف هذا الطلب؟')) return;
    saveOrders(orders.filter((order) => order.orderNumber !== orderNumber));
  };

  const loadCatalog = async () => {
    const catalog = await readAdminCatalog();
    setProducts(catalog.products);
    setCategories(catalog.categories);
    setHeroSlides(catalog.heroSlides);
    setCatalogReady(true);
    return catalog;
  };

  const catalogAction = async (action: () => Promise<void>, refresh = true) => {
    if (catalogBusy) return;
    setCatalogBusy(true);
    setCatalogError('');
    setCatalogNotice('');
    try {
      await action();
    } catch (error) {
      setCatalogError(error instanceof Error ? error.message : 'تعذر حفظ الكتالوج.');
    } finally {
      if (refresh) {
        try {
          await loadCatalog();
        } catch (error) {
          setCatalogReady(false);
          setCatalogError((previous) => previous || (error instanceof Error ? error.message : 'تعذر تحديث الكتالوج.'));
        }
        void refreshPublicCatalog().catch(() => {});
      }
      setCatalogBusy(false);
    }
  };

  useEffect(() => {
    if (!authenticated) {
      setCatalogReady(false);
      return;
    }
    void catalogAction(async () => { await loadCatalog(); }, false);
  }, [authenticated]);

  const importLocalCatalog = () => {
    if (!window.confirm('استيراد المنتجات والأقسام المحفوظة في هذا المتصفح إلى Supabase؟')) return;
    void catalogAction(async () => {
      const localCategories = JSON.parse(localStorage.getItem(CATEGORY_KEY) || '[]') as Category[];
      const localProducts = JSON.parse(localStorage.getItem(PRODUCT_KEY) || '[]') as Product[];
      if (!Array.isArray(localCategories) || !Array.isArray(localProducts)) {
        throw new Error('صيغة بيانات الكتالوج المحفوظة في المتصفح غير صالحة.');
      }
      const { categories: remoteCategories } = await loadCatalog();
      const categoryIds = new Set(remoteCategories.map(({ id }) => id));
      for (const item of localCategories) {
        await mutateCatalog({ table: 'categories', item, importing: true });
        categoryIds.add(item.id);
      }
      for (const product of localProducts) {
        const item = categoryIds.has(product.categoryId) ? product : { ...product, categoryId: '' };
        await mutateCatalog({ table: 'products', item, importing: true });
      }
      localStorage.setItem('dofdaa_catalog_imported_v1', 'true');
      setHasLocalCatalog(false);
      setCatalogNotice('تم استيراد الكتالوج المحلي إلى Supabase.');
    });
  };

  const saveProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const nameEn = String(form.get('nameEn') || '').trim();
    const nameAr = String(form.get('nameAr') || '').trim();
    if (!nameEn || !nameAr) return;
    await catalogAction(async () => {
      const base = editingProduct;
      const brandId = String(form.get('brandId') || '');
      const selectedBrand = brands.find((brand) => brand.id === brandId);
      const imageFile = form.get('productImageFile') as File | null;
      const image =
        imageFile && imageFile.size > 0
          ? await readImageAsDataUrl(imageFile)
          : String(form.get('image') || base?.image || '/dofdaa-navbar-logo.png');
      const product: Product = {
        id: base?.id || `product-${crypto.randomUUID()}`,
        brandId: brandId || base?.brandId,
        categoryId: String(form.get('categoryId') || ''),
        subCategoryId: base?.subCategoryId || 'general',
        brand: selectedBrand?.name || base?.brand || '',
        name: { en: nameEn, ar: nameAr },
        shortNote: { en: String(form.get('shortNoteEn') || ''), ar: String(form.get('shortNoteAr') || '') },
        price: Number(form.get('price') || 0),
        oldPrice: form.get('oldPrice') ? Number(form.get('oldPrice')) : undefined,
        rating: base?.rating || 0,
        reviewCount: base?.reviewCount || 0,
        inStock: form.get('inStock') === 'on',
        isNew: base ? base.isNew : true,
        isBestSeller: base?.isBestSeller,
        isFlashDeal: base?.isFlashDeal,
        variants: base?.variants,
        size: String(form.get('size') || ''),
        image,
        gallery: image === base?.image ? base.gallery : [image, ...(base?.gallery ?? []).filter((url) => url !== base?.image)],
        concerns: base?.concerns || [],
        suitableFor: base?.suitableFor || [],
        description: { en: String(form.get('descriptionEn') || ''), ar: String(form.get('descriptionAr') || '') },
        howToUse: base?.howToUse || { en: '', ar: '' },
        ingredients: base?.ingredients || { en: '', ar: '' },
      };
      await mutateCatalog({ table: 'products', item: product });
      formElement.reset();
      setEditingProduct(null);
    });
  };

  const deleteProduct = (id: string) => {
    if (!window.confirm('هل تريد حذف هذا الصنف؟')) return;
    void catalogAction(async () => {
      await mutateCatalog({ table: 'products', deleteId: id });
      setEditingProduct((current) => current?.id === id ? null : current);
    });
  };

  const addCategory = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const nameEn = String(form.get('categoryNameEn') || '').trim();
    const nameAr = String(form.get('categoryNameAr') || '').trim();
    if (!nameEn || !nameAr) return;
    await catalogAction(async () => {
      const categoryFile = form.get('categoryFile') as File | null;
      const coverImage =
        categoryFile && categoryFile.size > 0
          ? await readImageAsDataUrl(categoryFile)
          : String(form.get('categoryImage') || '/dofdaa-navbar-logo.png');
      const category: Category = {
        id: `category-${crypto.randomUUID()}`,
        name: { en: nameEn, ar: nameAr },
        description: { en: '', ar: '' },
        coverImage,
        iconName: 'Sparkles',
        tintColor: '#527A6B',
        accentBg: '#EEF4F1',
        subCategories: [],
      };
      await mutateCatalog({ table: 'categories', item: category });
      formElement.reset();
    });
  };

  const deleteCategory = (id: string) => {
    if (!window.confirm('هل تريد حذف هذا القسم؟')) return;
    void catalogAction(() => mutateCatalog({ table: 'categories', deleteId: id }));
  };

  const saveDelivery = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const next = {
      deliveryFee: Number(form.get('deliveryFee') || 0),
      freeThreshold: Number(form.get('freeThreshold') || 0),
      zones: String(form.get('zones') || ''),
    };
    setDelivery(next);
    localStorage.setItem(DELIVERY_KEY, JSON.stringify(next));
  };

  const readImageAsDataUrl = (file: File, uploadFromBrowser = true) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const image = new Image();
        image.onload = () => {
          const maxWidth = 1920;
          const scale = Math.min(1, maxWidth / image.naturalWidth);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(image.naturalWidth * scale);
          canvas.height = Math.round(image.naturalHeight * scale);
          const context = canvas.getContext('2d');
          if (!context) {
            resolve(String(reader.result));
            return;
          }
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          const supabaseClient = uploadFromBrowser ? supabase : null;
          if (!supabaseClient) {
            resolve(dataUrl);
            return;
          }
          canvas.toBlob(async (blob) => {
            if (!blob) {
              resolve(dataUrl);
              return;
            }
            const path = `uploads/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
            const { error } = await supabaseClient.storage
              .from('dofdaa-media')
              .upload(path, blob, { contentType: 'image/jpeg', upsert: false });
            if (error) {
              resolve(dataUrl);
              return;
            }
            const { data } = supabaseClient.storage.from('dofdaa-media').getPublicUrl(path);
            resolve(data.publicUrl);
          }, 'image/jpeg', 0.82);
        };
        image.onerror = () => reject(new Error('تعذّر قراءة ملف الصورة.'));
        image.src = String(reader.result);
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });

  const addHeroSlide = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const desktopFile = data.get('desktopFile') as File | null;
    const mobileFile = data.get('mobileFile') as File | null;

    await catalogAction(async () => {
      let desktopImage = String(data.get('desktopUrl') || '').trim();
      let mobileImage = String(data.get('mobileUrl') || '').trim();
      if (desktopFile && desktopFile.size > 0) desktopImage = await readImageAsDataUrl(desktopFile, false);
      if (mobileFile && mobileFile.size > 0) mobileImage = await readImageAsDataUrl(mobileFile, false);
      if (!desktopImage && !mobileImage && !editingHeroSlide) throw new Error('أضف صورة للبنر.');

      const slide: HeroSlide = {
        id: editingHeroSlide?.id || crypto.randomUUID(),
        title: {
          en: String(data.get('titleEn') || '').trim(),
          ar: String(data.get('titleAr') || '').trim(),
        },
        subtitle: {
          en: String(data.get('subtitleEn') || '').trim(),
          ar: String(data.get('subtitleAr') || '').trim(),
        },
        desktopImage: desktopImage || editingHeroSlide?.desktopImage || '',
        mobileImage: mobileImage || editingHeroSlide?.mobileImage || '',
        linkCategoryId: String(data.get('categoryId') || '') || undefined,
        enabled: editingHeroSlide?.enabled ?? true,
      };
      await mutateCatalog({ table: 'hero_slides', item: slide });
      setCatalogNotice('تم حفظ البنر في Supabase.');
      setEditingHeroSlide(null);
      form.reset();
    });
  };

  const toggleHeroSlide = (slide: HeroSlide) =>
    catalogAction(() => mutateCatalog({ table: 'hero_slides', item: { ...slide, enabled: !slide.enabled } }));

  const deleteHeroSlide = (id: string) => {
    if (!window.confirm('هل تريد حذف هذا البنر؟')) return;
    void catalogAction(async () => {
      await mutateCatalog({ table: 'hero_slides', deleteId: id });
      if (editingHeroSlide?.id === id) setEditingHeroSlide(null);
    });
  };

  const importLocalHeroSlides = () => catalogAction(async () => {
    let remaining = localHeroSlides;
    for (const slide of localHeroSlides) {
      await mutateCatalog({ table: 'hero_slides', item: slide, importing: true });
      remaining = remaining.filter((item) => item.id !== slide.id);
      localStorage.setItem(HERO_KEY, JSON.stringify(remaining));
      setLocalHeroSlides(remaining);
    }
    setCatalogNotice('تم استيراد البنرات إلى Supabase.');
  });

  const saveBrands = (next: BrandItem[]) => {
    setBrands(next);
    localStorage.setItem(BRAND_KEY, JSON.stringify(next));
  };

  const addBrand = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('brandName') || '').trim();
    if (!name) return;
    const file = data.get('brandFile') as File | null;
    const logo = file && file.size > 0
      ? await readImageAsDataUrl(file)
      : String(data.get('brandLogo') || '').trim();
    const brand: BrandItem = {
      id: `brand-${Date.now()}`,
      name,
      origin: String(data.get('brandOrigin') || '').trim(),
      logo,
    };
    saveBrands([...brands, brand]);
    form.reset();
  };

  const deleteBrand = (id: string) => {
    if (!window.confirm('هل تريد حذف هذه العلامة؟')) return;
    saveBrands(brands.filter((brand) => brand.id !== id));
  };

  const updateReviewStatus = (id: string, status: ProductReview['status']) => {
    const next = reviews.map((review) => review.id === id ? { ...review, status } : review);
    setReviews(next);
    localStorage.setItem('dofdaa_reviews_v1', JSON.stringify(next));
  };

  const deleteReview = (id: string) => {
    if (!window.confirm('هل تريد حذف هذا التعليق؟')) return;
    const next = reviews.filter((review) => review.id !== id);
    setReviews(next);
    localStorage.setItem('dofdaa_reviews_v1', JSON.stringify(next));
  };

  const printInvoice = (order: OrderReceipt) => {
    const rows = (order.items || []).map((item) => `
      <tr><td>${item.name}</td><td>${item.quantity}</td><td>${item.price} ج.م</td><td>${item.quantity * item.price} ج.م</td></tr>
    `).join('');
    const invoice = window.open('', '_blank', 'width=900,height=700');
    if (!invoice) return;
    invoice.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><title>فاتورة ${order.orderNumber}</title>
      <style>body{font-family:Tahoma,Arial,sans-serif;padding:36px;color:#17372f}h1{border-bottom:3px solid #527a6b;padding-bottom:16px}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{border:1px solid #dce6e1;padding:10px;text-align:right}th{background:#eef4f1}.meta{display:grid;grid-template-columns:1fr 1fr;gap:12px}.total{font-size:20px;margin-top:24px;text-align:left}@media print{button{display:none}}</style></head>
      <body><button onclick="window.print()">طباعة الفاتورة</button><h1>صيدلية ضفدع — فاتورة ضريبية مبسطة</h1>
      <div class="meta"><div><b>رقم الطلب:</b> ${order.orderNumber}</div><div><b>التاريخ:</b> ${order.date} ${order.time || ''}</div><div><b>العميل:</b> ${order.customerName}</div><div><b>الموبايل:</b> ${order.phone || '-'}</div><div><b>العنوان:</b> ${order.address}</div><div><b>الدفع:</b> ${order.paymentMethod === 'cod' ? 'عند الاستلام' : 'بطاقة بنكية'}</div></div>
      <table><thead><tr><th>المنتج</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead><tbody>${rows}</tbody></table><p class="total"><b>إجمالي الفاتورة: ${order.total} ج.م</b></p></body></html>`);
    invoice.document.close();
  };

  const stats = useMemo(() => {
    const delivered = orders.filter((order) => order.status === 'delivered');
    const revenue = orders
      .filter((order) => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.total, 0);
    const deliveredRevenue = delivered.reduce((sum, order) => sum + order.total, 0);
    return {
      revenue,
      deliveredRevenue,
      orders: orders.length,
      newOrders: orders.filter((order) => order.status === 'new' || !order.status).length,
      customers: new Set(orders.map((order) => order.phone || order.customerName)).size,
      averageOrder: orders.length ? revenue / orders.length : 0,
      conversionBase: 0,
    };
  }, [orders]);

  const visits = useMemo<Record<string, number>>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('dofdaa_analytics_v1') || '{}');
      return parsed && typeof parsed === 'object'
        ? parsed as Record<string, number>
        : {};
    } catch {
      return {} as Record<string, number>;
    }
  }, [tab, orders]);

  const visitDays = useMemo(() => {
    const result: { date: string; label: string; visits: number }[] = [];
    for (let offset = 6; offset >= 0; offset--) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      const key = date.toISOString().slice(0, 10);
      result.push({
        date: key,
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        visits: Number(visits[key] || 0),
      });
    }
    return result;
  }, [visits]);

  const totalVisits = useMemo(
    () => Object.values(visits).reduce<number>((sum, value) => sum + Number(value || 0), 0),
    [visits]
  );

  const customerRows = useMemo(() => {
    const map = new Map<string, {
      name: string;
      phone: string;
      address: string;
      orderCount: number;
      totalSpent: number;
      lastOrder: string;
    }>();
    orders.forEach((order) => {
      const key = order.phone || order.customerName;
      if (!key) return;
      const current = map.get(key) || {
        name: order.customerName,
        phone: order.phone || '',
        address: order.address,
        orderCount: 0,
        totalSpent: 0,
        lastOrder: order.date,
      };
      current.orderCount += 1;
      current.totalSpent += order.status === 'cancelled' ? 0 : order.total;
      if (order.date >= current.lastOrder) current.lastOrder = order.date;
      map.set(key, current);
    });
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  const filteredCustomers = useMemo(() => {
    const query = crmSearch.trim().toLowerCase();
    if (!query) return customerRows;
    return customerRows.filter((customer) =>
      [customer.name, customer.phone, customer.address]
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [customerRows, crmSearch]);

  const downloadCsv = (filename: string, rows: (string | number)[][]) => {
    const csv = '\ufeff' + rows
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportCustomers = () => {
    downloadCsv('dofdaa-customers.csv', [
      ['العميل', 'رقم الموبايل', 'العنوان', 'عدد الطلبات', 'إجمالي المشتريات', 'آخر طلب'],
      ...customerRows.map((customer) => [
        customer.name,
        customer.phone,
        customer.address,
        customer.orderCount,
        customer.totalSpent,
        customer.lastOrder,
      ]),
    ]);
  };

  const exportOrders = () => {
    downloadCsv('dofdaa-orders.csv', [
      ['رقم الطلب', 'التاريخ', 'العميل', 'الموبايل', 'العنوان', 'الإجمالي', 'الحالة', 'طريقة الدفع'],
      ...orders.map((order) => [
        order.orderNumber,
        order.date,
        order.customerName,
        order.phone || '',
        order.address,
        order.total,
        statusLabel[order.status || 'new'],
        order.paymentMethod === 'cod' ? 'عند الاستلام' : 'بطاقة',
      ]),
    ]);
  };

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09120f] px-4" dir="rtl">
        <div className="rounded-2xl bg-white px-8 py-6 text-sm font-bold text-[#17372f]">
          جارٍ التحقق من جلسة الدخول...
        </div>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09120f] px-4 text-slate-900" dir="rtl">
        <div className="w-full max-w-md rounded-[28px] bg-white p-8 shadow-2xl">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eef4f1]">
            <img src="/dofdaa-navbar-logo.png" alt="Dofdaa" className="h-14 w-14 object-contain" />
          </div>
          <h1 className="text-center text-2xl font-black text-[#17372f]">
            تسجيل دخول لوحة التحكم
          </h1>
          <p className="mt-2 text-center text-sm text-slate-500">
            أدخل بيانات الدخول الخاصة بلوحة التحكم
          </p>
          {loginError && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-bold leading-relaxed text-red-700">{loginError}</p>}
          <form onSubmit={loginWithCredentials} className="mt-6 space-y-4">
            <label className="block text-sm font-bold text-slate-700">
              اسم المستخدم
              <input
                autoComplete="username"
                required
                value={loginUsername}
                onChange={(event) => setLoginUsername(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-left outline-none focus:border-[#17372f]"
                dir="ltr"
              />
            </label>
            <label className="block text-sm font-bold text-slate-700">
              كلمة المرور
              <input
                autoComplete="current-password"
                required
                type="password"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-left outline-none focus:border-[#17372f]"
                dir="ltr"
              />
            </label>
            <button
              type="submit"
              disabled={loginSubmitting}
              className="flex w-full items-center justify-center rounded-xl bg-[#17372f] py-3.5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loginSubmitting ? 'جارٍ تسجيل الدخول...' : 'تسجيل الدخول'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const nav: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'نظرة عامة', icon: <LayoutDashboard className="h-5 w-5" /> },
    { id: 'orders', label: 'الطلبات', icon: <ShoppingBag className="h-5 w-5" /> },
    { id: 'crm', label: 'العملاء CRM', icon: <Users className="h-5 w-5" /> },
    { id: 'reports', label: 'التقارير والتحليل', icon: <BarChart3 className="h-5 w-5" /> },
    { id: 'hero', label: 'بنرات الهيرو', icon: <ImageIcon className="h-5 w-5" /> },
    { id: 'products', label: 'المنتجات والأقسام', icon: <Package className="h-5 w-5" /> },
    { id: 'categories', label: 'إدارة الأقسام', icon: <Tag className="h-5 w-5" /> },
    { id: 'brands', label: 'الشركات والعلامات', icon: <Box className="h-5 w-5" /> },
    { id: 'delivery', label: 'التوصيل والأسعار', icon: <Truck className="h-5 w-5" /> },
    { id: 'comments', label: 'تعليقات المنتجات', icon: <MessageSquare className="h-5 w-5" /> },
    { id: 'settings', label: 'الإعدادات', icon: <Settings className="h-5 w-5" /> },
  ];

  return (
    <div className="admin-shell min-h-screen bg-[#f4f7f5] text-slate-900" dir="rtl">
      {sidebarOpen && <button aria-label="إغلاق القائمة" className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed inset-y-0 right-0 z-50 flex w-72 flex-col bg-[#10251f] text-white transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex h-24 items-center gap-3 border-b border-white/10 px-5">
          <img src="/dofdaa-navbar-logo.png" alt="Dofdaa" className="h-16 w-16 shrink-0 rounded-2xl bg-white object-contain p-1.5" />
          <div><p className="font-black">صيدلية ضفدع</p><p className="text-xs text-white/50">لوحة الإدارة</p></div>
          <button className="mr-auto lg:hidden" onClick={() => setSidebarOpen(false)}><X className="h-5 w-5" /></button>
        </div>
        <nav className="flex-1 space-y-2 p-4">
          {nav.map((item) => (
            <button key={item.id} onClick={() => { setTab(item.id); setSidebarOpen(false); }} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${tab === item.id ? 'bg-[#527a6b] text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}>
              {item.icon}<span>{item.label}</span>
            </button>
          ))}
        </nav>
        <button onClick={logout} className="m-4 flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-white/70 hover:text-white"><LogOut className="h-5 w-5" />تسجيل الخروج</button>
      </aside>

      <div className="lg:mr-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/70 bg-white/90 px-4 backdrop-blur lg:px-8">
          <button className="rounded-xl border p-2 lg:hidden" onClick={() => setSidebarOpen(true)}><Menu className="h-5 w-5" /></button>
          <div><p className="text-xs font-bold text-slate-400">لوحة التحكم</p><h1 className="text-lg font-black text-[#17372f]">{nav.find((item) => item.id === tab)?.label}</h1></div>
          <button className="relative rounded-xl border border-slate-200 p-2.5"><Bell className="h-5 w-5" />{stats.newOrders > 0 && <span className="absolute -left-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{stats.newOrders}</span>}</button>
        </header>

        <main className="p-4 lg:p-8">
          {tab === 'overview' && (
            <>
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'إجمالي المبيعات', value: `${stats.revenue.toLocaleString('ar-EG')} ج.م`, icon: <CircleDollarSign />, color: 'bg-emerald-50 text-emerald-700' },
                  { label: 'إجمالي الطلبات', value: stats.orders, icon: <ClipboardList />, color: 'bg-blue-50 text-blue-700' },
                  { label: 'طلبات جديدة', value: stats.newOrders, icon: <Bell />, color: 'bg-amber-50 text-amber-700' },
                  { label: 'العملاء', value: stats.customers, icon: <Users />, color: 'bg-violet-50 text-violet-700' },
                ].map((card) => <div key={card.label} className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm"><div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}>{card.icon}</div><p className="mt-5 text-sm font-bold text-slate-500">{card.label}</p><p className="mt-1 text-2xl font-black text-[#17372f]">{card.value}</p></div>)}
              </section>
              <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,.7fr)]">
                <div className="rounded-2xl border border-slate-200/70 bg-white p-5 sm:p-6">
                  <div className="flex items-start justify-between">
                    <div><p className="text-xs font-bold text-slate-400">تحليل الزيارات</p><h2 className="mt-1 text-2xl font-black text-[#17372f]">{totalVisits.toLocaleString('ar-EG')}</h2></div>
                    <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700"><TrendingUp className="h-5 w-5" /></div>
                  </div>
                  <div className="mt-7 h-52 overflow-hidden rounded-xl bg-gradient-to-b from-[#eef4f1] to-white px-2 pt-4">
                    {(() => {
                      const max = Math.max(1, ...visitDays.map((day) => day.visits));
                      const points = visitDays.map((day, index) => {
                        const x = 30 + index * (520 / 6);
                        const y = 170 - (day.visits / max) * 120;
                        return `${x},${y}`;
                      }).join(' ');
                      return (
                        <svg viewBox="0 0 580 190" className="h-full w-full" role="img" aria-label="رسم بياني لزيارات آخر سبعة أيام">
                          <line x1="20" y1="170" x2="560" y2="170" stroke="#dbe6e1" />
                          <polyline points={points} fill="none" stroke="#527a6b" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                          {visitDays.map((day, index) => {
                            const x = 30 + index * (520 / 6);
                            const y = 170 - (day.visits / max) * 120;
                            return <g key={day.date}><circle cx={x} cy={y} r="5" fill="#17372f" /><text x={x} y="188" textAnchor="middle" fontSize="12" fill="#6b7c76">{day.label}</text></g>;
                          })}
                        </svg>
                      );
                    })()}
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                  {[
                    { label: 'متوسط قيمة الطلب', value: `${stats.averageOrder.toLocaleString('ar-EG', { maximumFractionDigits: 0 })} ج.م`, icon: <CircleDollarSign /> },
                    { label: 'زيارات اليوم', value: Number(visits[new Date().toISOString().slice(0, 10)] || 0).toLocaleString('ar-EG'), icon: <Users /> },
                    { label: 'معدل الطلبات', value: `${stats.orders ? ((stats.orders / Math.max(1, totalVisits)) * 100).toFixed(1) : '0'}٪`, icon: <TrendingUp /> },
                  ].map((card) => <div key={card.label} className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-white p-5"><div className="rounded-xl bg-slate-100 p-3 text-[#527a6b]">{card.icon}</div><div><p className="text-xs font-bold text-slate-400">{card.label}</p><p className="mt-1 text-xl font-black text-[#17372f]">{card.value}</p></div></div>)}
                </div>
              </section>
              <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200/70 bg-white">
                <div className="flex items-center justify-between border-b px-5 py-4"><h2 className="font-black">آخر الطلبات</h2><button onClick={() => setTab('orders')} className="flex items-center gap-1 text-xs font-bold text-[#527a6b]">عرض الكل <ChevronRight className="h-4 w-4" /></button></div>
                {orders.length === 0 ? <p className="p-10 text-center text-sm text-slate-400">لا توجد طلبات حتى الآن</p> : <div className="overflow-x-auto"><table className="w-full text-right text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-3">رقم الطلب</th><th className="px-5 py-3">العميل</th><th className="px-5 py-3">الإجمالي</th><th className="px-5 py-3">الحالة</th></tr></thead><tbody>{orders.slice(0, 6).map((order) => <tr key={order.orderNumber} className="border-t"><td className="px-5 py-4 font-bold">{order.orderNumber}</td><td className="px-5 py-4">{order.customerName}</td><td className="px-5 py-4">{order.total} ج.م</td><td className="px-5 py-4">{statusLabel[order.status || 'new']}</td></tr>)}</tbody></table></div>}
              </section>
            </>
          )}

          {tab === 'orders' && (
            <section className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white">
              <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><h2 className="font-black">إدارة الطلبات</h2><div className="relative"><Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={orderSearch} onChange={(event) => setOrderSearch(event.target.value)} placeholder="بحث برقم الطلب أو العميل" className="w-full rounded-xl border border-slate-200 py-2.5 pr-9 pl-3 text-sm sm:w-72" /></div></div>
              {filteredOrders.length === 0 ? <p className="p-12 text-center text-sm text-slate-400">لا توجد طلبات مطابقة</p> : <div className="overflow-x-auto"><table className="w-full min-w-[980px] text-right text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-3">الطلب</th><th className="px-5 py-3">العميل والتوصيل</th><th className="px-5 py-3">المنتجات</th><th className="px-5 py-3">الإجمالي</th><th className="px-5 py-3">الحالة</th><th className="px-5 py-3">إجراءات</th></tr></thead><tbody>{filteredOrders.map((order) => <tr key={order.orderNumber} className="border-t"><td className="px-5 py-4"><p className="font-black">{order.orderNumber}</p><p className="mt-1 text-xs text-slate-400">{order.date} {order.time}</p></td><td className="px-5 py-4"><p className="font-bold">{order.customerName}</p><p className="text-xs text-slate-500">{order.phone}</p><p className="mt-1 max-w-52 text-xs text-slate-500">{order.address}</p></td><td className="px-5 py-4">{order.items?.length ? <div className="flex items-center gap-2">{order.items.slice(0, 3).map((item) => <img key={item.id} src={item.image} alt={item.name} className="h-10 w-10 rounded-lg border bg-slate-50 object-cover" title={`${item.name} × ${item.quantity}`} />)}{order.items.length > 3 && <span className="text-xs">+{order.items.length - 3}</span>}</div> : `${order.itemsCount} أصناف`}</td><td className="px-5 py-4 font-black">{order.total} ج.م</td><td className="px-5 py-4"><select value={order.status || 'new'} onChange={(event) => updateOrderStatus(order.orderNumber, event.target.value as NonNullable<OrderReceipt['status']>) } className="rounded-lg border border-slate-200 px-2 py-2 text-xs font-bold"><option value="new">طلب جديد</option><option value="confirmed">تم التأكيد</option><option value="out_for_delivery">خرج للتوصيل</option><option value="delivered">تم التسليم</option><option value="cancelled">ملغي</option></select></td><td className="px-5 py-4"><div className="flex gap-2"><button title="طباعة الفاتورة" onClick={() => printInvoice(order)} className="rounded-lg border p-2 hover:bg-slate-50"><Printer className="h-4 w-4" /></button><button title="حذف الطلب" onClick={() => deleteOrder(order.orderNumber)} className="rounded-lg border p-2 text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></div>}
            </section>
          )}

          {tab === 'crm' && (
            <section className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white">
              <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div><h2 className="font-black">إدارة العملاء وCRM</h2><p className="mt-1 text-xs text-slate-400">{customerRows.length} عميل مسجل من الطلبات</p></div>
                <div className="flex gap-2">
                  <div className="relative"><Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={crmSearch} onChange={(event) => setCrmSearch(event.target.value)} placeholder="بحث عن عميل" className="w-full rounded-xl border border-slate-200 py-2.5 pr-9 pl-3 text-sm sm:w-64" /></div>
                  <button type="button" onClick={exportCustomers} className="flex shrink-0 items-center gap-2 rounded-xl bg-[#17372f] px-4 py-2.5 text-xs font-bold text-white"><Download className="h-4 w-4" />Excel</button>
                </div>
              </div>
              {filteredCustomers.length === 0 ? (
                <p className="p-12 text-center text-sm text-slate-400">لا توجد بيانات عملاء حتى الآن</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-right text-sm">
                    <thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-3">العميل</th><th className="px-5 py-3">الموبايل والعنوان</th><th className="px-5 py-3">عدد الطلبات</th><th className="px-5 py-3">إجمالي المشتريات</th><th className="px-5 py-3">آخر طلب</th></tr></thead>
                    <tbody>{filteredCustomers.map((customer) => (
                      <tr key={customer.phone || customer.name} className="border-t">
                        <td className="px-5 py-4"><p className="font-black">{customer.name}</p></td>
                        <td className="px-5 py-4"><p className="flex items-center gap-1 text-xs"><Phone className="h-3.5 w-3.5" />{customer.phone || '-'}</p><p className="mt-1 max-w-64 text-xs text-slate-400">{customer.address}</p></td>
                        <td className="px-5 py-4"><span className="rounded-full bg-blue-50 px-3 py-1 font-black text-blue-700">{customer.orderCount}</span></td>
                        <td className="px-5 py-4 font-black">{customer.totalSpent.toLocaleString('ar-EG')} ج.م</td>
                        <td className="px-5 py-4 text-slate-500">{customer.lastOrder}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {tab === 'reports' && (
            <div className="space-y-6">
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'إجمالي المبيعات', value: `${stats.revenue.toLocaleString('ar-EG')} ج.م`, icon: <CircleDollarSign /> },
                  { label: 'مبيعات المسلّم', value: `${stats.deliveredRevenue.toLocaleString('ar-EG')} ج.م`, icon: <TrendingUp /> },
                  { label: 'متوسط الطلب', value: `${stats.averageOrder.toLocaleString('ar-EG', { maximumFractionDigits: 0 })} ج.م`, icon: <ShoppingBag /> },
                  { label: 'الزيارات الكلية', value: totalVisits.toLocaleString('ar-EG'), icon: <Users /> },
                ].map((card) => <div key={card.label} className="rounded-2xl border border-slate-200/70 bg-white p-5"><div className="text-[#527a6b]">{card.icon}</div><p className="mt-4 text-xs font-bold text-slate-400">{card.label}</p><p className="mt-1 text-xl font-black text-[#17372f]">{card.value}</p></div>)}
              </section>
              <section className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white">
                <div className="flex items-center justify-between border-b px-5 py-4"><div><h2 className="font-black">التقرير المالي والطلبات</h2><p className="mt-1 text-xs text-slate-400">تصدير الطلبات والعملاء بصيغة CSV يمكن فتحها في Excel</p></div><div className="flex gap-2"><button type="button" onClick={exportOrders} className="flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold"><Download className="h-4 w-4" />تقرير الطلبات</button><button type="button" onClick={exportCustomers} className="flex items-center gap-2 rounded-xl bg-[#17372f] px-3 py-2.5 text-xs font-bold text-white"><Download className="h-4 w-4" />تقرير العملاء</button></div></div>
                <div className="grid gap-4 p-5 md:grid-cols-3">
                  {[
                    { label: 'طلبات جديدة', value: stats.newOrders },
                    { label: 'طلبات مؤكدة', value: orders.filter((order) => order.status === 'confirmed').length },
                    { label: 'طلبات ملغاة', value: orders.filter((order) => order.status === 'cancelled').length },
                  ].map((item) => <div key={item.label} className="rounded-2xl bg-[#f7faf8] p-5"><p className="text-xs font-bold text-slate-400">{item.label}</p><p className="mt-2 text-2xl font-black text-[#17372f]">{item.value}</p></div>)}
                </div>
              </section>
            </div>
          )}

          {tab === 'comments' && (
            <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
              <div className="flex items-center justify-between px-5 py-4">
                <div><h2 className="font-black">تعليقات وتقييمات المنتجات</h2><p className="mt-1 text-xs text-slate-400">{reviews.filter((review) => review.status === 'pending').length} تعليق بانتظار المراجعة</p></div>
              </div>
              {reviews.length === 0 ? (
                <p className="p-12 text-center text-sm text-slate-400">لا توجد تعليقات حتى الآن</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {reviews.map((review) => (
                    <article key={review.id} className="p-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-2"><b className="text-[#17372f]">{review.customerName}</b><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs">{review.productName}</span></div>
                          <p className="mt-2 text-sm leading-relaxed text-slate-600">{review.comment}</p>
                          <p className="mt-2 text-xs text-slate-400">{new Date(review.createdAt).toLocaleString('ar-EG')}</p>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          {review.status !== 'approved' && <button type="button" onClick={() => updateReviewStatus(review.id, 'approved')} className="flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700"><CheckCircle2 className="h-4 w-4" />قبول</button>}
                          {review.status !== 'rejected' && <button type="button" onClick={() => updateReviewStatus(review.id, 'rejected')} className="flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700"><CircleX className="h-4 w-4" />رفض</button>}
                          <button type="button" onClick={() => deleteReview(review.id)} className="rounded-xl p-2 text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === 'settings' && (
            <section className="max-w-3xl rounded-2xl border border-slate-200/70 bg-white p-5 sm:p-6">
              <div className="mb-6"><h2 className="font-black">إعدادات المتجر</h2><p className="mt-1 text-xs text-slate-400">بيانات التواصل والمعلومات الظاهرة للعملاء</p></div>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = new FormData(event.currentTarget);
                  const next = {
                    shopName: String(form.get('shopName') || ''),
                    phone: String(form.get('phone') || ''),
                    whatsapp: String(form.get('whatsapp') || ''),
                    email: String(form.get('email') || ''),
                    address: String(form.get('address') || ''),
                    taxNumber: String(form.get('taxNumber') || ''),
                    workingHours: String(form.get('workingHours') || ''),
                    announcement: String(form.get('announcement') || ''),
                  };
                  setSettings(next);
                  localStorage.setItem('dofdaa_settings_v1', JSON.stringify(next));
                }}
                className="grid gap-4 sm:grid-cols-2"
              >
                <label className="text-sm font-bold">اسم المتجر<input name="shopName" defaultValue={settings.shopName} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
                <label className="text-sm font-bold">رقم الهاتف<input name="phone" type="tel" defaultValue={settings.phone} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
                <label className="text-sm font-bold">رقم واتساب<input name="whatsapp" type="tel" defaultValue={settings.whatsapp} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
                <label className="text-sm font-bold">البريد الإلكتروني<input name="email" type="email" defaultValue={settings.email} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
                <label className="text-sm font-bold sm:col-span-2">العنوان<textarea name="address" defaultValue={settings.address} rows={2} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
                <label className="text-sm font-bold">الرقم الضريبي<input name="taxNumber" defaultValue={settings.taxNumber} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
                <label className="text-sm font-bold">مواعيد العمل<input name="workingHours" defaultValue={settings.workingHours} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
                <label className="text-sm font-bold sm:col-span-2">إشعار شريط الإعلانات أعلى الموقع<input name="announcement" defaultValue={settings.announcement} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label>
                <div className="sm:col-span-2"><button className="rounded-xl bg-[#17372f] px-5 py-3 text-sm font-bold text-white">حفظ إعدادات المتجر</button></div>
              </form>
            </section>
          )}

          {tab === 'hero' && (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
              <section className="rounded-2xl border border-slate-200/70 bg-white p-5">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="font-black">بنرات الهيرو</h2>
                    <p className="mt-1 text-xs text-slate-400">شريط عروض يتنقل تلقائيًا ويعمل على الديسكتوب والموبايل</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">{heroSlides.filter((slide) => slide.enabled).length} بنرات نشطة</span>
                </div>
                {catalogError && <p role="alert" className="mb-3 text-sm text-red-700">{catalogError}</p>}
                {catalogBusy && <p role="status" className="mb-3 text-sm">جارٍ تحديث البنرات…</p>}
                {catalogNotice && <p role="status" className="mb-3 text-sm text-emerald-700">{catalogNotice}</p>}
                {catalogError && !catalogReady && (
                  <button type="button" disabled={catalogBusy} className="mb-3 rounded-lg border px-3 py-2"
                    onClick={() => void catalogAction(async () => { await loadCatalog(); }, false)}>إعادة المحاولة</button>
                )}
                {localHeroSlides.length > 0 && (
                  <button type="button" disabled={catalogBusy || !catalogReady} className="mb-4 rounded-lg border px-3 py-2 disabled:opacity-60"
                    onClick={() => void importLocalHeroSlides()}>استيراد البنرات المحفوظة في المتصفح ({localHeroSlides.length})</button>
                )}
                {heroSlides.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 py-16 text-center">
                    <ImageIcon className="mx-auto h-8 w-8 text-slate-300" />
                    <p className="mt-3 text-sm font-bold text-slate-400">لا توجد بنرات مضافة</p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {heroSlides.map((slide) => (
                      <article key={slide.id} className="overflow-hidden rounded-2xl border border-slate-200">
                        <div className="aspect-[16/9] bg-slate-100">
                          {(slide.desktopImage || slide.mobileImage) && (
                            <img src={slide.desktopImage || slide.mobileImage} alt="" className="h-full w-full object-cover" />
                          )}
                        </div>
                        <div className="p-4">
                          <p className="font-black text-[#17372f]">{slide.title.ar || slide.title.en || 'بنر بدون عنوان'}</p>
                          <p className="mt-1 text-xs text-slate-400">{slide.subtitle.ar || slide.subtitle.en || 'بدون وصف'}</p>
                          <div className="mt-4 flex items-center justify-between">
                            <button type="button" disabled={catalogBusy || !catalogReady} onClick={() => void toggleHeroSlide(slide)} className={`rounded-lg px-3 py-2 text-xs font-bold ${slide.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{slide.enabled ? 'مفعّل' : 'معطّل'}</button>
                            <div className="flex gap-2">
                              <button type="button" disabled={catalogBusy || !catalogReady} onClick={() => setEditingHeroSlide(slide)} className="rounded-lg border px-3 py-2 text-xs font-bold hover:bg-slate-50">تعديل</button>
                              <button type="button" disabled={catalogBusy || !catalogReady} onClick={() => deleteHeroSlide(slide.id)} className="rounded-lg border p-2 text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="h-fit rounded-2xl border border-slate-200/70 bg-white p-5">
                <div className="mb-1 flex items-center justify-between">
                  <h2 className="font-black">{editingHeroSlide ? 'تعديل البنر' : 'إضافة بنر جديد'}</h2>
                  {editingHeroSlide && <button type="button" onClick={() => setEditingHeroSlide(null)} className="text-slate-400"><X className="h-5 w-5" /></button>}
                </div>
                <p className="mb-5 text-xs text-slate-400">المقاس الموصى به: 1920 × 1080 بكسل</p>
                <form key={editingHeroSlide?.id || 'new-hero'} onSubmit={addHeroSlide}>
                  <fieldset disabled={catalogBusy || !catalogReady} className="space-y-3 disabled:opacity-60">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold">صورة الديسكتوب 1920 × 1080</label>
                      <input name="desktopFile" type="file" accept="image/*" className="w-full text-xs" />
                      <input name="desktopUrl" defaultValue={editingHeroSlide?.desktopImage.startsWith('data:') ? '' : editingHeroSlide?.desktopImage || ''} placeholder="أو ضع رابط الصورة" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold">صورة الموبايل (اختياري)</label>
                      <input name="mobileFile" type="file" accept="image/*" className="w-full text-xs" />
                      <input name="mobileUrl" defaultValue={editingHeroSlide?.mobileImage.startsWith('data:') ? '' : editingHeroSlide?.mobileImage || ''} placeholder="أو ضع رابط صورة الموبايل" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                    </div>
                    <input name="titleAr" defaultValue={editingHeroSlide?.title.ar || ''} placeholder="عنوان العرض بالعربية" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                    <input name="titleEn" defaultValue={editingHeroSlide?.title.en || ''} placeholder="Offer title in English" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                    <textarea name="subtitleAr" defaultValue={editingHeroSlide?.subtitle.ar || ''} placeholder="نص العرض بالعربية" rows={2} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                    <textarea name="subtitleEn" defaultValue={editingHeroSlide?.subtitle.en || ''} placeholder="Offer subtitle" rows={2} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                    <select name="categoryId" defaultValue={editingHeroSlide?.linkCategoryId || ''} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                      <option value="">بدون زر أو رابط</option>
                      {categories.map((category) => <option key={category.id} value={category.id}>{category.name.ar || category.name.en}</option>)}
                    </select>
                    <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#17372f] py-3 text-sm font-bold text-white"><Plus className="h-4 w-4" />{editingHeroSlide ? 'حفظ تعديل البنر' : 'إضافة البنر'}</button>
                  </fieldset>
                </form>
              </section>
            </div>
          )}

          {(tab === 'products' || tab === 'categories') && (
            <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
              {catalogBusy && <p role="status">جارٍ تحديث الكتالوج…</p>}
              {catalogError && <p role="alert" className="text-red-700">{catalogError}</p>}
              {catalogNotice && <p role="status" className="text-emerald-700">{catalogNotice}</p>}
              {catalogError && !catalogReady && (
                <button type="button" disabled={catalogBusy} className="rounded-lg border px-3 py-2"
                  onClick={() => void catalogAction(async () => { await loadCatalog(); }, false)}>إعادة المحاولة</button>
              )}
              {hasLocalCatalog && (
                <button type="button" disabled={catalogBusy || !catalogReady}
                  className="rounded-lg bg-[#17372f] px-3 py-2 text-white disabled:opacity-50"
                  onClick={importLocalCatalog}>استيراد المنتجات والأقسام من هذا المتصفح</button>
              )}
            </div>
          )}

          {tab === 'products' && (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
              <section className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white">
                <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <h2 className="font-black">المنتجات ({products.length})</h2>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <select value={productCategoryFilter} onChange={(event) => setProductCategoryFilter(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                      <option value="all">كل الأقسام</option>
                      {categories.map((category) => <option key={category.id} value={category.id}>{category.name.ar || category.name.en}</option>)}
                    </select>
                    <div className="relative"><Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={productSearch} onChange={(event) => setProductSearch(event.target.value)} placeholder="بحث عن منتج" className="w-full rounded-xl border border-slate-200 py-2.5 pr-9 pl-3 text-sm sm:w-64" /></div>
                  </div>
                </div>
                {filteredProducts.length === 0 ? <p className="p-12 text-center text-sm text-slate-400">لا توجد منتجات</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-right text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="px-5 py-3">المنتج</th><th className="px-5 py-3">العلامة</th><th className="px-5 py-3">السعر</th><th className="px-5 py-3">الحالة</th><th className="px-5 py-3">إجراءات</th></tr></thead><tbody>{filteredProducts.map((product) => <tr key={product.id} className="border-t"><td className="px-5 py-3"><div className="flex items-center gap-3"><img src={product.image} alt="" className="h-12 w-12 rounded-xl border object-cover" /><div><p className="font-bold">{product.name.ar || product.name.en}</p><p className="text-xs text-slate-400">{product.size}</p></div></div></td><td className="px-5 py-3">{product.brand || '-'}</td><td className="px-5 py-3 font-black">{product.price} ج.م</td><td className="px-5 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${product.inStock ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>{product.inStock ? 'متوفر' : 'غير متوفر'}</span></td><td className="px-5 py-3"><div className="flex gap-2"><button onClick={() => setEditingProduct(product)} className="rounded-lg border px-3 py-2 text-xs font-bold hover:bg-slate-50">تعديل</button><button disabled={catalogBusy || !catalogReady} onClick={() => deleteProduct(product.id)} className="rounded-lg border p-2 text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody></table></div>}
              </section>
              <section className="h-fit rounded-2xl border border-slate-200/70 bg-white p-5">
                <div className="mb-5 flex items-center justify-between"><h2 className="font-black">{editingProduct ? 'تعديل المنتج' : 'إضافة منتج'}</h2>{editingProduct && <button onClick={() => setEditingProduct(null)} className="text-slate-400"><X className="h-5 w-5" /></button>}</div>
                <form key={editingProduct?.id ?? "new"} onSubmit={saveProduct}>
                  <fieldset disabled={catalogBusy || !catalogReady} className="space-y-3 disabled:opacity-60">
                  <input name="nameAr" defaultValue={editingProduct?.name.ar || ''} placeholder="اسم المنتج بالعربية" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                  <input name="nameEn" defaultValue={editingProduct?.name.en || ''} placeholder="Product name in English" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                  <div className="grid grid-cols-2 gap-3">
                    <select name="brandId" defaultValue={editingProduct?.brandId || brands.find((brand) => brand.name === editingProduct?.brand)?.id || ''} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                      <option value="">بدون علامة تجارية</option>
                      {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
                    </select>
                    <input name="size" defaultValue={editingProduct?.size || ''} placeholder="الحجم / العبوة" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                  </div>
                  <select name="categoryId" defaultValue={editingProduct?.categoryId ?? categories[0]?.id} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option value="">اختر القسم</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name.ar || category.name.en}</option>)}</select>
                  <div className="grid grid-cols-2 gap-3"><input name="price" type="number" min="0" defaultValue={editingProduct?.price || ''} placeholder="السعر" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /><input name="oldPrice" type="number" min="0" defaultValue={editingProduct?.oldPrice || ''} placeholder="السعر القديم" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold">صورة المنتج المضغوطة</label>
                    <input name="productImageFile" type="file" accept="image/*" className="w-full text-xs" />
                    <input name="image" defaultValue={editingProduct?.image.startsWith('data:') ? '' : editingProduct?.image || ''} placeholder="أو رابط صورة المنتج" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                  </div>
                  <textarea name="descriptionAr" defaultValue={editingProduct?.description.ar || ''} placeholder="وصف المنتج بالعربية" rows={3} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                  <textarea name="descriptionEn" defaultValue={editingProduct?.description.en || ''} placeholder="Product description" rows={2} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                  <input name="shortNoteAr" defaultValue={editingProduct?.shortNote.ar || ''} placeholder="نبذة قصيرة بالعربية" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                  <input name="shortNoteEn" defaultValue={editingProduct?.shortNote.en || ''} placeholder="Short note" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                  <label className="flex items-center gap-2 text-sm font-bold"><input name="inStock" type="checkbox" defaultChecked={editingProduct ? editingProduct.inStock : true} />متوفر في المخزون</label>
                  <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#17372f] py-3 text-sm font-bold text-white"><Plus className="h-4 w-4" />{editingProduct ? 'حفظ التعديل' : 'إضافة المنتج'}</button>
                  </fieldset>
                </form>
              </section>
            </div>
          )}

          {tab === 'categories' && (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
              <section>
                <div className="mb-4 flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-4">
                  <div className="relative flex-1"><Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={categorySearch} onChange={(event) => setCategorySearch(event.target.value)} placeholder="بحث في الأقسام" className="w-full rounded-xl border border-slate-200 py-2.5 pr-9 pl-3 text-sm" /></div>
                  <span className="text-xs font-bold text-slate-400">{categories.length} قسم</span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {categories
                    .filter((category) => {
                      const query = categorySearch.trim().toLowerCase();
                      return !query || category.name.ar.includes(query) || category.name.en.toLowerCase().includes(query);
                    })
                    .map((category) => (
                      <article key={category.id} className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white">
                        <img src={category.coverImage} alt="" className="h-36 w-full object-cover" />
                        <div className="p-4"><h3 className="font-black">{category.name.ar || category.name.en}</h3><p className="mt-1 text-xs text-slate-400">{category.name.en}</p><button disabled={catalogBusy || !catalogReady} onClick={() => deleteCategory(category.id)} className="mt-4 flex items-center gap-2 text-xs font-bold text-red-500"><Trash2 className="h-4 w-4" />حذف القسم</button></div>
                      </article>
                    ))}
                </div>
              </section>
              <section className="h-fit rounded-2xl border border-slate-200/70 bg-white p-5"><h2 className="mb-5 font-black">إضافة قسم جديد</h2><form onSubmit={addCategory}><fieldset disabled={catalogBusy || !catalogReady} className="space-y-3 disabled:opacity-60"><input name="categoryNameAr" placeholder="اسم القسم بالعربية" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /><input name="categoryNameEn" placeholder="Category name" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /><div><label className="mb-1.5 block text-xs font-bold">صورة القسم المضغوطة</label><input name="categoryFile" type="file" accept="image/*" className="w-full text-xs" /><input name="categoryImage" placeholder="أو رابط صورة القسم" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" /></div><button className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#17372f] py-3 text-sm font-bold text-white"><Plus className="h-4 w-4" />إضافة القسم</button></fieldset></form></section>
            </div>
          )}

          {tab === 'brands' && (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {brands.length === 0 ? (
                  <div className="col-span-full rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center text-sm text-slate-400">لا توجد شركات مضافة</div>
                ) : brands.map((brand) => (
                  <article key={brand.id} className="rounded-2xl border border-slate-200/70 bg-white p-5 text-center">
                    {brand.logo ? <img src={brand.logo} alt={brand.name} className="mx-auto h-20 max-w-full object-contain" /> : <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-[#eef4f1] text-xl font-black text-[#17372f]">{brand.name.slice(0, 2)}</div>}
                    <h3 className="mt-4 font-black text-[#17372f]">{brand.name}</h3>
                    {brand.origin && <p className="mt-1 text-xs text-slate-400">{brand.origin}</p>}
                    <button type="button" onClick={() => deleteBrand(brand.id)} className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-red-500"><Trash2 className="h-4 w-4" />حذف العلامة</button>
                  </article>
                ))}
              </section>
              <section className="h-fit rounded-2xl border border-slate-200/70 bg-white p-5">
                <h2 className="mb-1 font-black">إضافة شركة أو علامة</h2>
                <p className="mb-5 text-xs text-slate-400">ستظهر العلامة في المتجر ويمكن ربط منتجاتها بها</p>
                <form onSubmit={addBrand} className="space-y-3">
                  <input name="brandName" required placeholder="اسم الشركة أو العلامة" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                  <input name="brandOrigin" placeholder="الوصف أو الدولة" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                  <div>
                    <label className="mb-1.5 block text-xs font-bold">رفع اللوجو</label>
                    <input name="brandFile" type="file" accept="image/*" className="w-full text-xs" />
                    <input name="brandLogo" placeholder="أو رابط اللوجو" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
                  </div>
                  <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#17372f] py-3 text-sm font-bold text-white"><Plus className="h-4 w-4" />إضافة العلامة</button>
                </form>
              </section>
            </div>
          )}

          {tab === 'delivery' && (
            <section className="max-w-2xl rounded-2xl border border-slate-200/70 bg-white p-6"><div className="mb-6 flex items-center gap-3"><div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><Truck className="h-6 w-6" /></div><div><h2 className="font-black">إعدادات التوصيل</h2><p className="text-xs text-slate-400">تظهر هذه القيم في صفحة إتمام الطلب</p></div></div><form onSubmit={saveDelivery} className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold">سعر التوصيل (ج.م)<input name="deliveryFee" type="number" min="0" defaultValue={delivery.deliveryFee} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label><label className="text-sm font-bold">حد الشحن المجاني (ج.م)<input name="freeThreshold" type="number" min="0" defaultValue={delivery.freeThreshold} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label></div><label className="block text-sm font-bold">مناطق التوصيل<textarea name="zones" defaultValue={delivery.zones} rows={3} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5" /></label><button className="flex items-center gap-2 rounded-xl bg-[#17372f] px-5 py-3 text-sm font-bold text-white"><Settings className="h-4 w-4" />حفظ إعدادات التوصيل</button></form></section>
          )}
        </main>
      </div>
    </div>
  );
};
