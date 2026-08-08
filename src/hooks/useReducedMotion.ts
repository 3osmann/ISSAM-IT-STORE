"use client";

import { useReducedMotion as useFramerReducedMotion } from "framer-motion";

/**
 * Reacts to `prefers-reduced-motion`. Non-essential decorative animations
 * (tilt, fly-to-cart, floating, infinite loops) should be disabled when this
 * returns true.
 */
export function useReducedMotion(): boolean {
  return Boolean(useFramerReducedMotion());
}
