export const cleanupDraftStoreOnce = () => {
  if (typeof window === 'undefined') return;
  const flag = 'dofdaa_draft_store_reset_v2';
  if (localStorage.getItem(flag) === 'true') return;

  [
    'dofdaa_products_v1',
    'dofdaa_categories_v1',
    'dofdaa_brands_v1',
    'dofdaa_hero_slides_v1',
    'dofdaa_orders_v1',
    'dofdaa_reviews_v1',
  ].forEach((key) => localStorage.removeItem(key));

  localStorage.setItem(flag, 'true');
};
