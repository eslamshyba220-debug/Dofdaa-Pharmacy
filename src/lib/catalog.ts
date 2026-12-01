import { useEffect, useSyncExternalStore } from 'react';
import {
  BrandItem,
  Category,
  DeliverySettings,
  HeroSlide,
  LocalizedText,
  Product,
  ProductReview,
  StoreSettings,
} from '../types/pharmacy';
import { requireSupabase } from './supabase';

export interface Catalog {
  products: Product[];
  categories: Category[];
  heroSlides: HeroSlide[];
  brands: BrandItem[];
  reviews: ProductReview[];
  settings: StoreSettings;
  delivery: DeliverySettings;
}

export interface CatalogSnapshot extends Catalog {
  loading: boolean;
  error: string | null;
}

const defaultSettings: StoreSettings = {
  shopName: 'صيدلية ضفدع',
  phone: '',
  whatsapp: '',
  email: '',
  address: '',
  taxNumber: '',
  workingHours: 'يوميا من 9 صباحا حتى 12 ليلا',
  announcement: '',
};

const defaultDelivery: DeliverySettings = {
  deliveryFee: 45,
  freeThreshold: 750,
  zones: 'القاهرة والجيزة',
};

const initialCatalog: CatalogSnapshot = {
  products: [],
  categories: [],
  heroSlides: [],
  brands: [],
  reviews: [],
  settings: defaultSettings,
  delivery: defaultDelivery,
  loading: false,
  error: null,
};

let state = initialCatalog;
let pending: Promise<void> | undefined;
let loaded = false;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const snapshot = () => state;
const notify = () => listeners.forEach((listener) => listener());

const text = (value: unknown) => (typeof value === 'string' ? value : '');
const numeric = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};
const localized = (value: unknown): LocalizedText => {
  if (!value || typeof value !== 'object') return { en: '', ar: '' };
  const record = value as Record<string, unknown>;
  return { en: text(record.en), ar: text(record.ar) };
};
const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];

const iconNames: Category['iconName'][] = [
  'Sparkles', 'Wind', 'Baby', 'Smile', 'Pill', 'HeartPulse', 'Droplets',
  'ShieldCheck', 'Palette', 'Activity', 'Flower2',
];

export function mapProduct(row: Record<string, unknown>): Product {
  return {
    id: text(row.id),
    brandId: text(row.brand_id) || undefined,
    categoryId: text(row.category_id),
    subCategoryId: text(row.sub_category_id),
    brand: text(row.brand_name),
    name: localized(row.name),
    shortNote: localized(row.short_note),
    price: numeric(row.price),
    oldPrice: row.old_price == null ? undefined : numeric(row.old_price),
    rating: numeric(row.rating),
    reviewCount: numeric(row.review_count),
    inStock: row.in_stock !== false,
    isNew: row.is_new === true,
    isBestSeller: row.is_best_seller === true,
    isFlashDeal: row.is_flash_deal === true,
    size: text(row.size),
    variants: strings(row.variants),
    image: text(row.image_url),
    gallery: strings(row.gallery),
    concerns: strings(row.concerns),
    suitableFor: Array.isArray(row.suitable_for) ? row.suitable_for.map(localized) : [],
    description: localized(row.description),
    howToUse: localized(row.how_to_use),
    ingredients: localized(row.ingredients),
  };
}

export function mapCategory(row: Record<string, unknown>): Category {
  const icon = text(row.icon_name) as Category['iconName'];
  return {
    id: text(row.id),
    name: localized(row.name),
    description: localized(row.description),
    coverImage: text(row.cover_image),
    iconName: iconNames.includes(icon) ? icon : 'Sparkles',
    tintColor: text(row.tint_color) || '#527A6B',
    accentBg: text(row.accent_bg) || '#EEF4F1',
    bentoSpan: ['large', 'tall', 'wide', 'normal'].includes(text(row.bento_span))
      ? text(row.bento_span) as Category['bentoSpan']
      : undefined,
    subCategories: Array.isArray(row.sub_categories)
      ? row.sub_categories.filter((item): item is { id: string; name: LocalizedText } =>
        Boolean(item && typeof item === 'object' && typeof (item as { id?: unknown }).id === 'string')
      ).map((item) => ({ id: item.id, name: localized(item.name) }))
      : [],
  };
}

export function mapHeroSlide(row: Record<string, unknown>): HeroSlide {
  return {
    id: text(row.id),
    title: localized(row.title),
    subtitle: localized(row.subtitle),
    desktopImage: text(row.desktop_image),
    mobileImage: text(row.mobile_image),
    linkCategoryId: text(row.link_category_id) || undefined,
    enabled: row.is_active !== false,
  };
}

export function mapBrand(row: Record<string, unknown>): BrandItem {
  return {
    id: text(row.id),
    name: text(row.name),
    origin: text(row.origin) || undefined,
    logo: text(row.logo_url) || undefined,
  };
}

export function mapReview(row: Record<string, unknown>): ProductReview {
  return {
    id: text(row.id),
    productId: text(row.product_id),
    productName: text(row.product_name),
    customerName: text(row.customer_name),
    rating: numeric(row.rating),
    comment: text(row.comment),
    createdAt: text(row.created_at),
    status: row.status === 'approved' || row.status === 'rejected' ? row.status : 'pending',
  };
}

const readSettings = (rows: Record<string, unknown>[]) => {
  const settingsRow = rows.find((row) => row.key === 'contact');
  const deliveryRow = rows.find((row) => row.key === 'delivery');
  const savedSettings = (settingsRow?.value || {}) as Record<string, unknown>;
  const savedDelivery = (deliveryRow?.value || {}) as Record<string, unknown>;
  return {
    settings: {
      shopName: text(savedSettings.shopName) || defaultSettings.shopName,
      phone: text(savedSettings.phone),
      whatsapp: text(savedSettings.whatsapp),
      email: text(savedSettings.email),
      address: text(savedSettings.address),
      taxNumber: text(savedSettings.taxNumber),
      workingHours: text(savedSettings.workingHours) || defaultSettings.workingHours,
      announcement: text(savedSettings.announcement),
    },
    delivery: {
      deliveryFee: numeric(savedDelivery.deliveryFee, defaultDelivery.deliveryFee),
      freeThreshold: numeric(savedDelivery.freeThreshold, defaultDelivery.freeThreshold),
      zones: text(savedDelivery.zones) || defaultDelivery.zones,
    },
  };
};

export async function readCatalogFromSupabase(admin = false): Promise<Catalog> {
  const client = requireSupabase();
  const [products, categories, slides, brands, reviews, settings] = await Promise.all([
    client.from('products').select('*').order('sort_order').order('created_at'),
    client.from('categories').select('*').order('sort_order').order('created_at'),
    client.from('hero_slides').select('*').order('sort_order').order('created_at'),
    client.from('brands').select('*').order('name'),
    client.from('product_reviews').select('*').order('created_at', { ascending: false }),
    client.from('store_settings').select('key,value').in('key', ['contact', 'delivery']),
  ]);
  for (const result of [products, categories, slides, brands, reviews, settings]) {
    if (result.error) throw result.error;
  }
  const parsedSettings = readSettings((settings.data || []) as Record<string, unknown>[]);
  return {
    products: ((products.data || []) as Record<string, unknown>[])
      .filter((row) => admin || row.is_active !== false).map(mapProduct),
    categories: ((categories.data || []) as Record<string, unknown>[])
      .filter((row) => admin || row.is_active !== false).map(mapCategory),
    heroSlides: ((slides.data || []) as Record<string, unknown>[])
      .filter((row) => admin || row.is_active !== false).map(mapHeroSlide),
    brands: ((brands.data || []) as Record<string, unknown>[])
      .filter((row) => admin || row.is_active !== false).map(mapBrand),
    reviews: ((reviews.data || []) as Record<string, unknown>[])
      .filter((row) => admin || row.status === 'approved').map(mapReview),
    ...parsedSettings,
  };
}

export async function saveCatalogItem(
  table: 'products',
  item: Product
): Promise<void>;
export async function saveCatalogItem(
  table: 'categories',
  item: Category
): Promise<void>;
export async function saveCatalogItem(
  table: 'hero_slides',
  item: HeroSlide
): Promise<void>;
export async function saveCatalogItem(
  table: 'products' | 'categories' | 'hero_slides',
  item: Product | Category | HeroSlide
): Promise<void> {
  const client = requireSupabase();
  if (table === 'products' && 'price' in item) {
    const { error } = await client.from('products').upsert({
        id: item.id,
        category_id: item.categoryId || null,
        sub_category_id: item.subCategoryId || null,
        brand_id: item.brandId || null,
        brand_name: item.brand || '',
        name: item.name,
        short_note: item.shortNote,
        price: item.price,
        old_price: item.oldPrice ?? null,
        rating: item.rating,
        review_count: item.reviewCount,
        in_stock: item.inStock,
        is_new: item.isNew ?? false,
        is_best_seller: item.isBestSeller ?? false,
        is_flash_deal: item.isFlashDeal ?? false,
        size: item.size,
        variants: item.variants || [],
        image_url: item.image,
        gallery: item.gallery,
        concerns: item.concerns,
        suitable_for: item.suitableFor,
        description: item.description,
        how_to_use: item.howToUse,
        ingredients: item.ingredients,
      });
    if (error) throw error;
    return;
  }
  if (table === 'categories' && 'coverImage' in item) {
    const { error } = await client.from('categories').upsert({
      id: item.id,
      name: item.name,
      description: item.description,
      cover_image: item.coverImage,
      icon_name: item.iconName,
      tint_color: item.tintColor,
      accent_bg: item.accentBg,
      bento_span: item.bentoSpan || null,
      sub_categories: item.subCategories,
    });
    if (error) throw error;
    return;
  }
  if (table === 'hero_slides' && 'desktopImage' in item) {
    const { error } = await client.from('hero_slides').upsert({
      id: item.id,
      title: item.title,
      subtitle: item.subtitle,
      desktop_image: item.desktopImage,
      mobile_image: item.mobileImage || null,
      link_category_id: item.linkCategoryId || null,
      is_active: item.enabled,
    });
    if (error) throw error;
    return;
  }
  throw new Error('نوع سجل الكتالوج لا يطابق الجدول المحدد.');
}

export async function deleteCatalogItem(table: 'products' | 'categories' | 'hero_slides', id: string) {
  const { error } = await requireSupabase().from(table).delete().eq('id', id);
  if (error) throw error;
}

export async function saveBrandItem(brand: BrandItem) {
  const { error } = await requireSupabase().from('brands').upsert({
    id: brand.id,
    name: brand.name,
    origin: brand.origin || null,
    logo_url: brand.logo || null,
    is_active: true,
  });
  if (error) throw error;
}

export async function deleteBrandItem(id: string) {
  const { error } = await requireSupabase().from('brands').delete().eq('id', id);
  if (error) throw error;
}

export async function saveStoreSetting(key: 'contact' | 'delivery', value: StoreSettings | DeliverySettings) {
  const { error } = await requireSupabase().from('store_settings').upsert({ key, value });
  if (error) throw error;
}

export async function createProductReview(review: Omit<ProductReview, 'id' | 'createdAt' | 'status'>) {
  const { error } = await requireSupabase().from('product_reviews').insert({
    product_id: review.productId,
    product_name: review.productName,
    customer_name: review.customerName,
    rating: review.rating,
    comment: review.comment,
    status: 'pending',
  });
  if (error) throw error;
}

export async function refreshPublicCatalog() {
  if (pending) return pending;
  state = { ...state, loading: true, error: null };
  notify();
  pending = readCatalogFromSupabase()
    .then((catalog) => {
      state = { ...catalog, loading: false, error: null };
      loaded = true;
    })
    .catch((error: unknown) => {
      state = {
        ...state,
        loading: false,
        error: error instanceof Error ? error.message : 'تعذر تحميل بيانات المتجر من Supabase.',
      };
      loaded = true;
    })
    .finally(() => {
      pending = undefined;
      notify();
    });
  return pending;
}

export function useCatalog() {
  const result = useSyncExternalStore(subscribe, snapshot, snapshot);
  useEffect(() => {
    if (!loaded && !pending) {
      void refreshPublicCatalog();
    }
  }, []);
  return result;
}
