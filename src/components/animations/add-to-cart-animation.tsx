"use client";

import { AnimatePresence, motion } from "framer-motion";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type FlySpec = { id: string; image: string; x: number; y: number; width: number; height: number };
type FlyToCartValue = {
  /** Animate the product image from a source rect to the cart icon. */
  flyToCart: (from: DOMRect, image?: string | null) => void;
  /** Register the cart button element used as the fly destination. */
  registerCartButton: (el: HTMLElement | null) => void;
};

const FlyToCartContext = createContext<FlyToCartValue | null>(null);

/**
 * Premium "add to cart" fly animation: the product image lifts from the card,
 * travels to the cart icon, shrinks and fades into it. Disabled entirely for
 * reduced-motion users.
 */
export function FlyToCartProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const cartRef = useRef<HTMLElement | null>(null);
  const idRef = useRef(0);
  const [items, setItems] = useState<FlySpec[]>([]);

  const registerCartButton = useCallback((el: HTMLElement | null) => {
    cartRef.current = el;
  }, []);

  const flyToCart = useCallback(
    (from: DOMRect, image?: string | null) => {
      if (reduced) return;
      const cart = cartRef.current?.getBoundingClientRect();
      if (!cart) return;
      const id = `fly-${++idRef.current}`;
      const spec: FlySpec = {
        id,
        image: image || "/placeholder.png",
        x: from.left,
        y: from.top,
        width: from.width,
        height: from.height,
      };
      setItems((prev) => [...prev, spec]);
    },
    [reduced]
  );

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const value = useMemo<FlyToCartValue>(() => ({ flyToCart, registerCartButton }), [flyToCart, registerCartButton]);

  return (
    <FlyToCartContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {items.map((item) => {
          const cart = cartRef.current?.getBoundingClientRect();
          if (!cart) return null;
          const endX = cart.left + cart.width / 2 - item.width / 2;
          const endY = cart.top + cart.height / 2 - item.height / 2;
          return (
            <motion.div
              key={item.id}
              className="pointer-events-none fixed left-0 top-0 z-[90] overflow-hidden rounded-lg"
              style={{ width: item.width, height: item.height }}
              initial={{ x: item.x, y: item.y, scale: 1, opacity: 1, rotate: 0 }}
              animate={{ x: endX, y: endY, scale: 0.12, opacity: 0.35, rotate: 12 }}
              transition={{ type: "spring", stiffness: 240, damping: 22, mass: 0.9 }}
              onAnimationComplete={() => remove(item.id)}
            >
              <img src={item.image} alt="" className="h-full w-full object-cover" draggable={false} />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </FlyToCartContext.Provider>
  );
}

export function useFlyToCart(): FlyToCartValue {
  const ctx = useContext(FlyToCartContext);
  if (!ctx) throw new Error("useFlyToCart must be used within FlyToCartProvider");
  return ctx;
}
