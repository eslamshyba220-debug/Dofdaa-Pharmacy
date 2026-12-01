import { createHash } from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Category, HeroSlide, Product } from '../src/types/pharmacy';
import type { AdminApiRequest, AdminApiResponse } from '../api/admin';

export type Catalog = { products: Product[]; categories: Category[]; heroSlides: HeroSlide[] };

export type CatalogMutation =
  | { table: 'products'; item: Product; importing?: boolean }
  | { table: 'categories'; item: Category; importing?: boolean }
  | { table: 'hero_slides'; item: HeroSlide; importing?: boolean }
  | { table: 'products' | 'categories' | 'hero_slides'; deleteId: string };

type HeroRow = {
  id: string;
  title: HeroSlide['title'];
  subtitle: HeroSlide['subtitle'];
  desktop_image: string;
  mobile_image: string | null;
  link_category_id: string | null;
  is_active: boolean;
};

const heroFields = 'id,title,subtitle,desktop_image,mobile_image,link_category_id,is_active';

function readHero(row: HeroRow): HeroSlide {
  return {
    id: row.id, title: row.title, subtitle: row.subtitle,
    desktopImage: row.desktop_image, mobileImage: row.mobile_image ?? '',
    linkCategoryId: row.link_category_id ?? undefined, enabled: row.is_active,
  };
}

async function storeHeroImage(client: SupabaseClient, image: string) {
  if (!image.startsWith('data:')) return image;
  const match = /^data:(image\/(?:jpeg|png|webp|avif));base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);
  if (!match) throw new Error('Invalid banner image');
  const [, contentType, encoded] = match;
  const bytes = Buffer.from(encoded, 'base64');
  const hash = createHash('sha256').update(bytes).digest('hex');
  const path = 'banners/' + hash + '.' + contentType.split('/')[1];
  const bucket = client.storage.from('dofdaa-media');
  const { error } = await bucket.upload(path, bytes, { contentType, upsert: true });
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}

type CategoryRow = {
  id: string; name: Category['name']; description: Category['description'];
  cover_image: string | null; icon_name: Category['iconName']; tint_color: string;
  accent_bg: string; bento_span: Category['bentoSpan'] | null;
  sub_categories: Category['subCategories'];
};

type ProductRow = {
  id: string; category_id: string | null; sub_category_id: string | null;
  brand_id: string | null; brand_name: string; name: Product['name'];
  short_note: Product['shortNote']; price: number; old_price: number | null;
  rating: number; review_count: number; in_stock: boolean; is_new: boolean;
  is_best_seller: boolean; is_flash_deal: boolean; size: string;
  variants: string[]; image_url: string | null; gallery: string[];
  concerns: string[]; suitable_for: Product['suitableFor'];
  description: Product['description']; how_to_use: Product['howToUse'];
  ingredients: Product['ingredients'];
};

const categoryFields = 'id,name,description,cover_image,icon_name,tint_color,accent_bg,bento_span,sub_categories';
const productFields = 'id,category_id,sub_category_id,brand_id,brand_name,name,short_note,price,old_price,rating,review_count,in_stock,is_new,is_best_seller,is_flash_deal,size,variants,image_url,gallery,concerns,suitable_for,description,how_to_use,ingredients';
const placeholderImage = '/dofdaa-navbar-logo.png';

type Table = CatalogMutation['table'];

class CatalogReadError extends Error {
  constructor(
    readonly table: Table,
    readonly code: string | undefined,
    message: string
  ) {
    super(message);
    this.name = 'CatalogReadError';
  }
}

const tableLabels: Record<Table, string> = {
  products: 'المنتجات',
  categories: 'الأقسام',
  hero_slides: 'البنرات',
};

function readCategory(row: CategoryRow): Category {
  return {
    id: row.id, name: row.name, description: row.description,
    coverImage: row.cover_image ?? placeholderImage, iconName: row.icon_name,
    tintColor: row.tint_color, accentBg: row.accent_bg,
    bentoSpan: row.bento_span ?? undefined, subCategories: row.sub_categories,
  };
}

function readProduct(row: ProductRow): Product {
  return {
    id: row.id, categoryId: row.category_id ?? '', subCategoryId: row.sub_category_id ?? '',
    brandId: row.brand_id ?? undefined, brand: row.brand_name, name: row.name,
    shortNote: row.short_note, price: row.price, oldPrice: row.old_price ?? undefined,
    rating: row.rating, reviewCount: row.review_count, inStock: row.in_stock,
    isNew: row.is_new, isBestSeller: row.is_best_seller, isFlashDeal: row.is_flash_deal,
    size: row.size, variants: row.variants, image: row.image_url ?? placeholderImage,
    gallery: row.gallery, concerns: row.concerns, suitableFor: row.suitable_for,
    description: row.description, howToUse: row.how_to_use, ingredients: row.ingredients,
  };
}

function writeCategory(item: Category): CategoryRow {
  return {
    id: item.id, name: item.name, description: item.description, cover_image: item.coverImage,
    icon_name: item.iconName, tint_color: item.tintColor, accent_bg: item.accentBg,
    bento_span: item.bentoSpan ?? null, sub_categories: item.subCategories,
  };
}

function writeProduct(item: Product, brandId: string | null): ProductRow {
  return {
    id: item.id, category_id: item.categoryId || null, sub_category_id: item.subCategoryId || null,
    brand_id: brandId, brand_name: item.brand, name: item.name, short_note: item.shortNote,
    price: item.price, old_price: item.oldPrice ?? null, rating: item.rating,
    review_count: item.reviewCount, in_stock: item.inStock, is_new: item.isNew ?? false,
    is_best_seller: item.isBestSeller ?? false, is_flash_deal: item.isFlashDeal ?? false,
    size: item.size, variants: item.variants ?? [], image_url: item.image, gallery: item.gallery,
    concerns: item.concerns, suitable_for: item.suitableFor, description: item.description,
    how_to_use: item.howToUse, ingredients: item.ingredients,
  };
}

async function readRows<Row>(client: SupabaseClient, table: Table, fields: string, publicOnly: boolean): Promise<Row[]> {
  const rows: Row[] = [];
  const pageSize = 100;
  for (let offset = 0; ; offset += pageSize) {
    let query = client.from(table).select(fields);
    if (publicOnly) query = query.eq('is_active', true);
    const { data, error } = await query.order('sort_order').order('created_at', { ascending: table !== 'products' })
      .order('id').range(offset, offset + pageSize - 1).overrideTypes<Row[], { merge: false }>();
    if (error) throw new CatalogReadError(table, error.code, error.message);
    rows.push(...data);
    if (data.length < pageSize) return rows;
  }
}

export async function handleCatalog(request: AdminApiRequest, response: AdminApiResponse, publicOnly: boolean) {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return response.status(503).json({ error: 'اضبط VITE_SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY على الخادم.' });
  }

  try {
    const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    if (request.method === 'GET') {
      const [products, categories, heroSlides] = await Promise.all([
        readRows<ProductRow>(client, 'products', productFields, publicOnly),
        readRows<CategoryRow>(client, 'categories', categoryFields, publicOnly),
        readRows<HeroRow>(client, 'hero_slides', heroFields, publicOnly),
      ]);
      return response.status(200).json({ products: products.map(readProduct), categories: categories.map(readCategory), heroSlides: heroSlides.map(readHero) });
    }

    const body = request.body as CatalogMutation | null;
    if (!body || (body.table !== 'products' && body.table !== 'categories' && body.table !== 'hero_slides')) {
      return response.status(400).json({ error: 'طلب الكتالوج غير صالح.' });
    }
    if ('deleteId' in body) {
      if (typeof body.deleteId !== 'string' || !body.deleteId) {
        return response.status(400).json({ error: 'معرّف الحذف غير صالح.' });
      }
      const { error } = await client.from(body.table).delete().eq('id', body.deleteId);
      if (error) throw error;
    } else if (body.table === 'hero_slides') {
      const item = body.item;
      if (typeof item?.id !== 'string' || !item.id || !item.title || !item.subtitle ||
          typeof item.desktopImage !== 'string' || typeof item.mobileImage !== 'string' ||
          (!item.desktopImage && !item.mobileImage) || typeof item.enabled !== 'boolean') {
        return response.status(400).json({ error: 'بيانات البنر غير صالحة.' });
      }

      let categoryId = item.linkCategoryId || null;
      if (categoryId && body.importing) {
        const { data, error } = await client.from('categories').select('id').eq('id', categoryId).maybeSingle();
        if (error) throw error;
        categoryId = data?.id ?? null;
      }
      const [desktopImage, mobileImage] = await Promise.all([
        storeHeroImage(client, item.desktopImage),
        storeHeroImage(client, item.mobileImage),
      ]);
      const row: HeroRow = {
        id: item.id, title: item.title, subtitle: item.subtitle, desktop_image: desktopImage,
        mobile_image: mobileImage || null, link_category_id: categoryId, is_active: item.enabled,
      };
      const { error } = await client.from('hero_slides').upsert(row, {
        onConflict: 'id', ignoreDuplicates: body.importing === true,
      });
      if (error) throw error;
    } else {
      if (typeof body.item?.id !== 'string' || !body.item.id || !body.item.name) {
        return response.status(400).json({ error: 'بيانات الكتالوج غير صالحة.' });
      }
      const options = { onConflict: 'id', ignoreDuplicates: body.importing === true };
      if (body.table === 'categories') {
        const { error } = await client.from(body.table).upsert(writeCategory(body.item), options);
        if (error) throw error;
      } else {
        let brandId: string | null = null;
        if (body.item.brandId) {
          const { data, error } = await client.from('brands').select('id').eq('id', body.item.brandId).maybeSingle();
          if (error) throw error;
          brandId = data?.id ?? null;
        }
        const { error } = await client.from(body.table).upsert(writeProduct(body.item, brandId), options);
        if (error) throw error;
      }
    }
    return response.status(200).json({ saved: true });
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    const readError = error instanceof CatalogReadError ? error : null;
    const requestBody = request.body as { table?: unknown } | null;
    const table = readError?.table ??
      (typeof requestBody?.table === 'string' ? requestBody.table : undefined);
    console.error('Catalog request failed', {
      operation: request.method === 'GET' ? 'read' : 'write',
      table,
      code: code ?? null,
      message: error instanceof Error ? error.message : 'Unknown error',
    });
    return response.status(code === '23503' ? 409 : 502).json({
      error: code === '23503'
        ? 'القسم المرتبط غير موجود في Supabase. راجع القسم قبل الحفظ.'
        : readError
          ? `تعذرت قراءة جدول ${tableLabels[readError.table]} من Supabase (رمز ${code || 'غير معروف'}). راجع إعدادات الاتصال وأعمدة الجدول.${publicOnly ? '' : ` التفاصيل: ${readError.message}`}`
          : code
            ? `تعذر تنفيذ العملية في Supabase (رمز ${code}). راجع سجلات الخادم.`
        : 'تعذر تنفيذ العملية في Supabase. راجع إعدادات الاتصال والجداول وحاول مرة أخرى.',
    });
  }
}
