"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useState, type MouseEvent, type ReactNode } from "react";
import { useProductAnimation } from "@/hooks/useProductAnimation";
import { cn } from "@/lib/utils";

const PARTICLE_COUNT = 8;

/**
 * Wishlist heart with a premium micro interaction: the heart scales and
 * rotates, then a few small particles burst outward. Deliberately subtle —
 * no excessive confetti.
 */
export function WishlistHeart({
  active,
  onToggle,
  className,
  ariaLabel,
  children,
}: {
  active: boolean;
  onToggle: () => void;
  className?: string;
  ariaLabel: string;
  children?: ReactNode;
}) {
  const { features, reduced } = useProductAnimation();
  const [burst, setBurst] = useState(0);
  const animated = features.wishlist && !reduced;

  function handleClick(e: MouseEvent) {
    e.preventDefault();
    if (animated) setBurst((b) => b + 1);
    onToggle();
  }

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      title={ariaLabel}
      onClick={handleClick}
      className={cn("relative inline-flex items-center justify-center", className)}
    >
      <motion.span
        key={burst}
        className="inline-flex"
        initial={{ scale: 1 }}
        animate={animated ? { scale: [1, 1.3, 1], rotate: [0, -10, 0] } : undefined}
        transition={{ duration: 0.45, times: [0, 0.5, 1] }}
      >
        {children ?? <Heart className={cn("h-4 w-4", active && "fill-rose-500 text-rose-500")} />}
      </motion.span>

      <AnimatePresence>
        {burst > 0 && animated && (
          <motion.span
            key={`burst-${burst}`}
            className="pointer-events-none absolute inset-0"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {Array.from({ length: PARTICLE_COUNT }).map((_, i) => {
              const angle = (i / PARTICLE_COUNT) * Math.PI * 2;
              const dist = 16 + (i % 3) * 7;
              return (
                <motion.span
                  key={i}
                  className="absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-rose-500"
                  initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
                  animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity: 0, scale: 1 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              );
            })}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
