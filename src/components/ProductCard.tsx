import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/pharmacy';
import { ShimmerImage } from './MotionPrimitives';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0 }) => {
  const {
    lang,
    t,
    navigateProduct,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const [heartPulse, setHeartPulse] = useState(0);
  const cardImgRef = useRef<HTMLDivElement | null>(null);
  const wishlisted = isWishlisted(product.id);

  const discountPct =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHeartPulse((p) => p + 1);
    toggleWishlist(product.id);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.inStock) return;
    addToCart(product, 1, undefined, cardImgRef.current);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -6 }}
      onClick={() => navigateProduct(product.id)}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[24px] border border-[#527A6B]/10 bg-white p-3 shadow-[0_6px_22px_rgba(31,71,61,0.04)] transition-shadow duration-300 hover:shadow-[0_20px_44px_rgba(31,71,61,0.12)]"
    >
      {/* Image Frame */}
      <div
        ref={cardImgRef}
        className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-[#EEF4F1]"
      >
        <ShimmerImage
          src={product.image}
          alt={t(product.name)}
          containerClassName="h-full w-full"
          className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.08] ${
            !product.inStock ? 'grayscale opacity-75' : ''
          }`}
        />

        {/* Single Clean Badge (Max 1) */}
        {product.inStock && discountPct > 0 && (
          <span className="absolute start-3 top-3 rounded-lg bg-[#E8B86D] px-2.5 py-1 text-[11px] font-extrabold text-[#1F473D] tabular-nums shadow-sm">
            -{discountPct}%
          </span>
        )}
        {product.inStock && !discountPct && product.isNew && (
          <span className="absolute start-3 top-3 rounded-lg bg-[#527A6B] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            {lang === 'ar' ? 'جديد' : 'New'}
          </span>
        )}

        {/* Sold Out Ribbon */}
        {!product.inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#1F473D]/25 backdrop-blur-[1px]">
            <span className="rounded-xl bg-[#1F473D] px-4 py-1.5 text-xs font-bold tracking-wide text-white shadow-lg">
              {lang === 'ar' ? 'نفذت الكمية' : 'Out of Stock'}
            </span>
          </div>
        )}

        {/* Quick View & Wishlist Buttons sliding in on hover (always accessible on touch) */}
        <div className="absolute end-2.5 top-2.5 flex flex-col gap-2">
          <motion.button
            key={heartPulse}
            animate={heartPulse > 0 ? { scale: [1, 1.35, 0.9, 1] } : {}}
            transition={{ duration: 0.3 }}
            type="button"
            onClick={handleWishlistClick}
            aria-label={lang === 'ar' ? 'أضف للمفضلة' : 'Toggle wishlist'}
            className={`flex h-9 w-9 items-center justify-center rounded-full shadow-md backdrop-blur-md transition-all duration-200 ${
              wishlisted
                ? 'bg-[#1F473D] text-[#E8B86D]'
                : 'bg-white/90 text-[#1F473D] hover:bg-white sm:translate-x-2 sm:opacity-0 sm:group-hover:translate-x-0 sm:group-hover:opacity-100'
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#E8B86D]' : ''}`} />
          </motion.button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigateProduct(product.id);
            }}
            aria-label={lang === 'ar' ? 'عرض سريع' : 'Quick view'}
            className="hidden h-9 w-9 translate-x-2 items-center justify-center rounded-full bg-white/90 text-[#1F473D] opacity-0 shadow-md backdrop-blur-md transition-all duration-200 hover:bg-white sm:flex sm:group-hover:translate-x-0 sm:group-hover:opacity-100"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Product Body */}
      <div className="flex flex-1 flex-col justify-between px-1.5 pt-3 pb-1">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#6B7C76]">
            <span className="truncate font-semibold">{product.brand}</span>
            <span className="flex shrink-0 items-center gap-1 font-semibold text-[#1F473D] tabular-nums">
              <Star className="h-3.5 w-3.5 fill-[#E8B86D] text-[#E8B86D]" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <h3 className="mt-1.5 line-clamp-2 min-h-[2.6rem] text-[15px] font-bold leading-snug text-[#1F473D] transition-colors group-hover:text-[#527A6B]">
            {t(product.name)}
          </h3>
        </div>

        {/* Price + Tactile Add to Cart */}
        <div className="mt-3 flex items-end justify-between gap-2 border-t border-[#EEF4F1] pt-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-[#1F473D] tabular-nums">
                {product.price}
              </span>
              <span className="text-xs font-bold text-[#527A6B]">
                {lang === 'ar' ? 'ج.م' : 'EGP'}
              </span>
            </div>
            {product.oldPrice && (
              <span className="block text-xs text-[#6B7C76] line-through tabular-nums">
                {product.oldPrice} {lang === 'ar' ? 'ج.م' : 'EGP'}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleAddToCart}
            className={`flex h-10 items-center gap-1.5 rounded-2xl px-3.5 text-xs font-bold whitespace-nowrap transition-all duration-200 ${
              product.inStock
                ? 'bg-[#EEF4F1] text-[#1F473D] hover:bg-[#1F473D] hover:text-white active:scale-95'
                : 'cursor-not-allowed bg-slate-100 text-slate-400'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>
              {product.inStock
                ? lang === 'ar'
                  ? 'أضف للسلة'
                  : 'Add'
                : lang === 'ar'
                  ? 'نفذت'
                  : 'Sold Out'}
            </span>
          </button>
        </div>
      </div>
    </motion.article>
  );
};
