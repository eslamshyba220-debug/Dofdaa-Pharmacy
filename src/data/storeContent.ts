import {
  BrandItem,
  CustomerReview,
  HealthConcern,
  LocalizedText,
  OfferSlide,
} from '../types/pharmacy';

export const ANNOUNCEMENTS: LocalizedText[] = [
];

export const OFFER_SLIDES: OfferSlide[] = [
];

export const HEALTH_CONCERNS: HealthConcern[] = [
];

export const TRUSTED_BRANDS: BrandItem[] = [
];

export const WHY_CHOOSE_STATS: Array<{
  id: string;
  target: number;
  suffix: string;
  arSuffix?: string;
  label: LocalizedText;
  detail: LocalizedText;
}> = [];

export const CUSTOMER_REVIEWS: CustomerReview[] = [];
