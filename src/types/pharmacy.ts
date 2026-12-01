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
  brandId?: string;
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
  origin?: string;
  logo?: string;
}

export interface OrderReceipt {
  orderNumber: string;
  date: string;
  time?: string;
  createdAt?: string;
  total: number;
  subtotal?: number;
  discount?: number;
  deliveryFee?: number;
  paymentMethod: 'cod' | 'card';
  customerName: string;
  phone?: string;
  address: string;
  itemsCount: number;
  customerUserId?: string;
  status?: 'new' | 'confirmed' | 'out_for_delivery' | 'delivered' | 'cancelled';
  items?: {
    id: string;
    name: string;
    image: string;
    quantity: number;
    price: number;
  }[];
}

export interface HeroSlide {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  desktopImage: string;
  mobileImage: string;
  linkCategoryId?: string;
  enabled: boolean;
}

export interface ProductReview {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface DeliverySettings {
  deliveryFee: number;
  freeThreshold: number;
  zones: string;
}

export interface StoreSettings {
  shopName: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  taxNumber: string;
  workingHours: string;
  announcement: string;
}

export interface CustomerRecord {
  id: string;
  authUserId: string | null;
  name: string;
  phone: string | null;
  email: string | null;
  address: string;
  createdAt: string;
}

export type AppView = 'home' | 'category' | 'product' | 'wishlist' | 'search';
