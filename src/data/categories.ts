import { Category } from '../types/pharmacy';
import { cleanupDraftStoreOnce } from '../lib/dataCleanup';

cleanupDraftStoreOnce();

export const CATEGORIES: Category[] = (() => {
  try {
    const saved = localStorage.getItem('dofdaa_categories_v1');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
})();
