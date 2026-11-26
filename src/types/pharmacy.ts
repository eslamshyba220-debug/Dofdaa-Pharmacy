export type Language = 'en' | 'ar';

export interface LocalizedText {
  en: string;
  ar: string;
}

export interface SubCategory {
  id: string;
  name: LocalizedText;
}

export interface Category {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  coverImage: string;
  iconName:
    | 'Sparkles'
    | 'Wind'
    | 'Baby'
    | 'Smile'
    | 'Pill'
    | 'HeartPulse'
    | 'Droplets'
    | 'ShieldCheck'
    | 'Palette'
    | 'Activity'
    | 'Flower2';
  tintColor: string;
  accentBg: string;
  bentoSpan?: 'large' | 'tall' | 'wide' | 'normal';
  subCategories: SubCategory[];
}

export interface Product {
  id: string;
  categoryId: string;
  subCategoryId: string;
  brand: string;
  name: LocalizedText;
  shortNote: LocalizedText;
  price: number; // EGP
  oldPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  isFlashDeal?: boolean;
  size: string;
  variants?: string[];
  image: string;
  gallery: string[];
  concerns: string[];
  suitableFor: LocalizedText[];
  description: LocalizedText;
  howToUse: LocalizedText;
  ingredients: LocalizedText;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVariant?: string;
}

export interface OfferSlide {
  id: string;
  kicker: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  ctaText: LocalizedText;
  targetCategoryId: string;
  image: string;
  theme: 'mint' | 'dark' | 'gold';
}

export interface HealthConcern {
  id: string;
  label: LocalizedText;
  categoryId: string;
}

export interface CustomerReview {
  id: string;
  name: LocalizedText;
  city: LocalizedText;
  rating: number;
  productName: LocalizedText;
  productId: string;
  quote: LocalizedText;
}

export interface BrandItem {
  id: string;
  name: string;
  origin: string;
}

export interface OrderReceipt {
  orderNumber: string;
  date: string;
  total: number;
  paymentMethod: 'cod' | 'card';
  customerName: string;
  address: string;
  itemsCount: number;
}

export type AppView = 'home' | 'category' | 'product' | 'wishlist' | 'search';
