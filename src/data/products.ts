import { Product } from '../types/pharmacy';
import { cleanupDraftStoreOnce } from '../lib/dataCleanup';

cleanupDraftStoreOnce();

export const PRODUCTS: Product[] = (() => {
  try {
    const saved = localStorage.getItem('dofdaa_products_v1');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
})();
