import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Leaf } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const RevealSection: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.section>
  );
};

export const ShimmerImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
}> = ({ src, alt, className = '', containerClassName = '' }) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#EEF4F1] ${containerClassName}`}>
      {!loaded && !errored && (
        <div className="absolute inset-0 skeleton-shimmer" aria-hidden="true" />
      )}
      {errored ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF4F1] to-[#DDE9E3] p-4 text-center">
          <Leaf className="h-8 w-8 text-[#527A6B] opacity-70" />
          <span className="mt-2 line-clamp-2 text-xs font-medium text-[#1F473D]/70">
            {alt}
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        />
      )}
    </div>
  );
};

export const FlyingCartOverlay: React.FC = () => {
  const { flyingParticles } = useStore();

  return (
    <div className="pointer-events-none fixed inset-0 z-[100]">
      <AnimatePresence>
        {flyingParticles.map((p) => (
          <motion.div
            key={p.id}
            initial={{
              position: 'fixed',
              left: p.startX - 24,
              top: p.startY - 24,
              width: 48,
              height: 48,
              scale: 1,
              opacity: 1,
              borderRadius: '14px',
            }}
            animate={{
              left: p.endX - 14,
              top: p.endY - 14,
              scale: [1, 1.15, 0.35],
              opacity: [1, 0.95, 0],
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-2 border-[#527A6B] bg-white shadow-xl"
          >
            <img
              src={p.image}
              alt=""
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

/**
 * Custom animated Botanical Pharmacist Frog mascot (Lottie-like vector motion)
 */
export const AnimatedFrogMascot: React.FC<{ className?: string }> = ({
  className = 'w-44 h-44',
}) => {
  return (
    <motion.div
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
      className={`relative select-none ${className}`}
    >
      <svg
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full drop-shadow-md"
        aria-label="Dofdaa Pharmacy Frog Pharmacist Mascot"
      >
        {/* Soft botanical aura */}
        <circle cx="110" cy="115" r="88" fill="#DCEAE3" />
        <path
          d="M36 142C24 108 42 54 92 42C142 30 188 64 186 112C184 160 144 190 96 186C58 183 45 166 36 142Z"
          fill="#CFE2D8"
        />

        {/* Frog Coat / Body */}
        <path
          d="M64 176C64 140 82 122 110 122C138 122 156 140 156 176C156 184 146 190 110 190C74 190 64 184 64 176Z"
          fill="#FFFFFF"
          stroke="#1F473D"
          strokeWidth="3"
        />
        {/* Coat lapel */}
        <path d="M96 124L110 148L124 124" stroke="#527A6B" strokeWidth="3" strokeLinecap="round" />
        {/* Green shirt underneath */}
        <path d="M100 124L110 142L120 124Z" fill="#527A6B" />

        {/* Frog Head */}
        <ellipse cx="110" cy="96" rx="46" ry="34" fill="#6D9B89" stroke="#1F473D" strokeWidth="3" />
        {/* Cheek blush */}
        <ellipse cx="77" cy="103" rx="7" ry="4" fill="#E8B86D" opacity="0.55" />
        <ellipse cx="143" cy="103" rx="7" ry="4" fill="#E8B86D" opacity="0.55" />

        {/* Eye domes */}
        <circle cx="88" cy="68" r="15" fill="#6D9B89" stroke="#1F473D" strokeWidth="3" />
        <circle cx="132" cy="68" r="15" fill="#6D9B89" stroke="#1F473D" strokeWidth="3" />

        {/* Eyes + animated blink */}
        <motion.g
          animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
          transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.46, 0.5, 0.54, 1] }}
          style={{ transformOrigin: '110px 68px' }}
        >
          <circle cx="88" cy="68" r="9.5" fill="#FFFFFF" />
          <circle cx="132" cy="68" r="9.5" fill="#FFFFFF" />
          <circle cx="89" cy="68" r="5" fill="#1F473D" />
          <circle cx="133" cy="68" r="5" fill="#1F473D" />
          <circle cx="91" cy="66" r="2" fill="#FFFFFF" />
          <circle cx="135" cy="66" r="2" fill="#FFFFFF" />
        </motion.g>

        {/* Gold Pharmacist Glasses */}
        <circle cx="88" cy="68" r="14" stroke="#E8B86D" strokeWidth="3" fill="none" />
        <circle cx="132" cy="68" r="14" stroke="#E8B86D" strokeWidth="3" fill="none" />
        <path d="M102 68H118" stroke="#E8B86D" strokeWidth="3" strokeLinecap="round" />

        {/* Smile */}
        <path
          d="M93 102C99 110 121 110 127 102"
          stroke="#1F473D"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Floating Apothecary Serum Bottle */}
        <motion.g
          animate={{ y: [0, -5, 0], rotate: [-3, 3, -3] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '165px 140px' }}
        >
          <rect
            x="151"
            y="124"
            width="28"
            height="36"
            rx="8"
            fill="#E8B86D"
            stroke="#1F473D"
            strokeWidth="2.5"
          />
          <rect x="159" y="114" width="12" height="10" rx="2" fill="#1F473D" />
          <path d="M165 104V114" stroke="#1F473D" strokeWidth="3" strokeLinecap="round" />
          <rect x="156" y="134" width="18" height="14" rx="3" fill="#FFFFFF" />
          <path d="M165 137V145M161 141H169" stroke="#527A6B" strokeWidth="2" strokeLinecap="round" />
        </motion.g>

        {/* Left Paw holding bottle */}
        <circle cx="150" cy="152" r="9" fill="#6D9B89" stroke="#1F473D" strokeWidth="2.5" />
      </svg>
    </motion.div>
  );
};

export const EmptyIllustration: React.FC<{ type: 'cart' | 'search' | 'success' }> = ({
  type,
}) => {
  if (type === 'success') {
    return (
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#EEF4F1]"
      >
        <svg viewBox="0 0 64 64" className="h-14 w-14">
          <motion.circle
            cx="32"
            cy="32"
            r="28"
            fill="#527A6B"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.35 }}
          />
          <motion.path
            d="M20 33L28 41L45 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, delay: 0.2 }}
          />
        </svg>
      </motion.div>
    );
  }

  return (
    <motion.div
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#EEF4F1]"
    >
      <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none">
        {type === 'cart' ? (
          <>
            <path
              d="M16 22H48L44 48H20L16 22Z"
              stroke="#527A6B"
              strokeWidth="3"
              strokeLinejoin="round"
              fill="#FFFFFF"
            />
            <path
              d="M24 22V17C24 12.6 27.6 9 32 9C36.4 9 40 12.6 40 17V22"
              stroke="#1F473D"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="32" cy="35" r="4" fill="#E8B86D" />
          </>
        ) : (
          <>
            <circle cx="29" cy="29" r="14" stroke="#527A6B" strokeWidth="3" fill="#FFFFFF" />
            <path d="M39 39L50 50" stroke="#1F473D" strokeWidth="3.5" strokeLinecap="round" />
          </>
        )}
      </svg>
    </motion.div>
  );
};
