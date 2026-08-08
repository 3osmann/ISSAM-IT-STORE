"use client";

import { useEffect, useState } from "react";
import { useAnimations } from "@/components/providers/animations-provider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { AnimationSettings } from "@/lib/animations/config";

type PointerCapabilities = { fine: boolean; coarse: boolean; lowEnd: boolean };

export type ProductAnimationFeatures = {
  entrance: boolean;
  hover: boolean;
  tilt: boolean;
  floating: boolean;
  rotation: boolean;
  addToCart: boolean;
  wishlist: boolean;
  pageTransitions: boolean;
  scrollReveal: boolean;
  category: boolean;
  skeleton: boolean;
  quickView: boolean;
  price: boolean;
  gallery: boolean;
  carousel: boolean;
  search: boolean;
  filter: boolean;
  lowStock: boolean;
  flashSale: boolean;
};

function detectPointer(): PointerCapabilities {
  if (typeof window === "undefined") return { fine: false, coarse: false, lowEnd: false };
  const nav = navigator as Navigator & { hardwareConcurrency?: number; deviceMemory?: number };
  return {
    fine: window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    coarse: window.matchMedia("(pointer: coarse)").matches,
    lowEnd: (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4,
  };
}

/**
 * Resolves the animation settings into per-feature flags, respecting the
 * user's reduced-motion preference and device capabilities:
 *  - Mouse-only effects (hover lift, 3D tilt) require a fine pointer.
 *  - Intensive 3D effects are disabled on low-end / mobile devices.
 */
export function useProductAnimation(): {
  settings: AnimationSettings;
  reduced: boolean;
  pointer: PointerCapabilities;
  features: ProductAnimationFeatures;
} {
  const { settings } = useAnimations();
  const reduced = useReducedMotion();
  const [pointer, setPointer] = useState<PointerCapabilities>({ fine: false, coarse: false, lowEnd: false });

  useEffect(() => {
    setPointer(detectPointer());
    const onChange = () => setPointer(detectPointer());
    const mql = window.matchMedia("(hover: hover) and (pointer: fine)");
    mql.addEventListener?.("change", onChange);
    return () => mql.removeEventListener?.("change", onChange);
  }, []);

  const enabled = settings.enabled;
  const features: ProductAnimationFeatures = {
    entrance: enabled.entrance,
    hover: enabled.hover && pointer.fine && !reduced,
    tilt: enabled.tilt && pointer.fine && !reduced && !pointer.lowEnd,
    floating: enabled.floating && !reduced,
    rotation: enabled.rotation && !reduced && !pointer.lowEnd,
    addToCart: enabled.addToCart && !reduced,
    wishlist: enabled.wishlist && !reduced,
    pageTransitions: enabled.pageTransitions,
    scrollReveal: enabled.scrollReveal,
    category: enabled.category,
    skeleton: enabled.skeleton,
    quickView: enabled.quickView,
    price: enabled.price && !reduced,
    gallery: enabled.gallery,
    carousel: enabled.carousel,
    search: enabled.search,
    filter: enabled.filter,
    lowStock: enabled.lowStock && !reduced,
    flashSale: enabled.flashSale && !reduced,
  };

  return { settings, reduced, pointer, features };
}
