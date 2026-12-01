import { useEffect, useSyncExternalStore } from 'react';
import type { Catalog, CatalogMutation } from '../../supabase/catalog-data';

export async function requestCatalog<T>(options?: RequestInit): Promise<T> {
  const response = await fetch('/api/admin', options);
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    throw new Error(result?.error || 'تعذر الاتصال بخادم الكتالوج.');
  }
  return result as T;
}

export const readAdminCatalog = () => requestCatalog<Catalog>({ headers: { 'X-Dofdaa-Catalog': 'admin' } });

export async function mutateCatalog(mutation: CatalogMutation) {
  const body = JSON.stringify(mutation);
  if (new Blob([body]).size > 4 * 1024 * 1024) {
    throw new Error('حجم بيانات العنصر أكبر من 4 ميجابايت. استخدم صورة أصغر أو رابط صورة.');
  }
  await requestCatalog({
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body,
  });
}

let catalog: Catalog = { products: [], categories: [], heroSlides: [] };
let loaded = false;
let pending: Promise<void> | undefined;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const snapshot = () => catalog;

export function refreshPublicCatalog() {
  if (pending) return pending;
  pending = requestCatalog<Catalog>({ headers: { 'X-Dofdaa-Catalog': 'public' } })
    .then((result) => {
      catalog = result;
      loaded = true;
      listeners.forEach((listener) => listener());
    })
    .finally(() => { pending = undefined; });
  return pending;
}

export function useCatalog() {
  const result = useSyncExternalStore(subscribe, snapshot, snapshot);
  useEffect(() => {
    if (!loaded) void refreshPublicCatalog().catch(() => {});
  }, []);
  return result;
}
