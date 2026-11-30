import React from 'react';
import { useCatalog } from '../lib/catalog';
import { motion } from 'motion/react';
import { useStore } from '../context/StoreContext';
import { ShimmerImage } from './MotionPrimitives';

export const CategoryStories: React.FC = () => {
  const { categories } = useCatalog();
  const { t, navigateCategory } = useStore();

  return (
    <section className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 sm:py-8">
      <div className="no-scrollbar flex items-start gap-4 overflow-x-auto pb-2 sm:gap-6">
        {categories.map((cat, idx) => (
          <motion.button
            key={cat.id}
            type="button"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: idx * 0.03 }}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => navigateCategory(cat.id)}
            className="group flex w-20 shrink-0 flex-col items-center text-center sm:w-24"
          >
            {/* Instagram-Stories Gradient Ring */}
            <div className="relative rounded-full bg-gradient-to-tr from-[#1F473D] via-[#527A6B] to-[#E8B86D] p-[2.5px] shadow-sm transition-shadow duration-300 group-hover:shadow-[0_0_22px_rgba(82,122,107,0.38)]">
              <div className="rounded-full bg-white p-[2.5px]">
                <ShimmerImage
                  src={cat.coverImage}
                  alt={t(cat.name)}
                  containerClassName="h-16 w-16 rounded-full sm:h-[74px] sm:w-[74px]"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              </div>
            </div>
            <span className="mt-2.5 line-clamp-2 text-xs font-bold leading-tight text-[#1F473D] transition-colors group-hover:text-[#527A6B]">
              {t(cat.name)}
            </span>
          </motion.button>
        ))}
      </div>
    </section>
  );
};
